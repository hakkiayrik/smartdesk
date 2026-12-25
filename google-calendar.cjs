// A private iCal URL is a credential. Only the local CLI can configure it.
const { Worker, isMainThread, parentPort, workerData } = require('node:worker_threads');
const HOUR = 3600000;
const DAY = 24 * HOUR;
const TR = 3 * HOUR;

function calendarUrl(value) {
  const url = new URL(value);
  if (url.origin !== 'https://calendar.google.com' || url.username || url.password ||
      url.search || url.hash || !/^\/calendar\/ical\/[^/]+\/(private-[\w-]+|public)\/basic\.ics$/.test(url.pathname))
    throw Error('Invalid Google Calendar URL');
  return url.href;
}

// For TZIDs without an embedded VTIMEZONE, use the server's IANA timezone data.
function timestamp(date, zone) {
  if (date.isDate) return Date.parse(date.toString() + 'T00:00:00+03:00');
  if (date.zone.tzid !== 'floating') return date.toUnixTime() * 1000;
  const wall = Date.UTC(date.year, date.month - 1, date.day, date.hour, date.minute, date.second);
  if (!zone || zone === 'Europe/Istanbul') return wall - TR;
  const fmt = new Intl.DateTimeFormat('en-GB', {
    timeZone: zone, year: 'numeric', month: 'numeric', day: 'numeric', hourCycle: 'h23',
    hour: 'numeric', minute: 'numeric', second: 'numeric'
  });
  let ms = wall;
  for (let n = 0; n < 3; n++) {
    const p = Object.fromEntries(fmt.formatToParts(ms).map((i) => [i.type, Number(i.value)]));
    const delta = wall - Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second);
    if (!delta) break;
    ms += delta;
  }
  return ms;
}

// Seek only when the rule is a single, fixed interval in UTC. Other rules
// retain their original DTSTART so BYxxx filters and local DST keep their phase.
function recurrenceIterator(event, earliest) {
  const rules = event.component.getAllProperties('rrule');
  const start = event.startDate;
  if (start.zone.tzid !== 'UTC' || rules.length !== 1 || event.component.hasProperty('rdate'))
    return event.iterator();
  const rule = rules[0].getFirstValue();
  const seconds = { SECONDLY: 1, MINUTELY: 60, HOURLY: 3600, DAILY: 86400, WEEKLY: 604800 }[rule.freq];
  if (!seconds || Object.keys(rule.parts).length) return event.iterator();
  const step = seconds * (rule.interval || 1);
  const skipped = Math.floor((earliest / 1000 - start.toUnixTime()) / step);
  if (skipped <= 0) return event.iterator();
  if (rule.count && skipped >= rule.count) return null;
  const anchor = start.clone();
  anchor.fromUnixTime(start.toUnixTime() + skipped * step);
  if (rule.until && anchor.compare(rule.until) > 0) return null;
  if (rule.count) {
    const remaining = rule.clone();
    remaining.count -= skipped;
    rules[0].setValue(remaining);
  }
  return event.iterator(anchor);
}

function agenda(text, now) {
  const ICAL = require('ical.js');
  const root = new ICAL.Component(ICAL.parse(text));
  if (root.name !== 'vcalendar') throw Error('Expected iCalendar');
  const until = Math.floor((now + TR) / DAY) * DAY - TR + 7 * DAY;
  let partial = false;
  const rows = [], overrides = new Map(), masters = [];
  const zone = root.getFirstPropertyValue('x-wr-timezone');
  for (const entry of root.getAllSubcomponents('vevent')) {
    const event = new ICAL.Event(entry, { exceptions: [] });
    if (event.isRecurrenceException()) {
      if (!overrides.has(event.uid)) overrides.set(event.uid, []);
      overrides.get(event.uid).push(event);
    } else masters.push(event);
  }
  function add(item, startDate, endDate) {
    if (item.component.getFirstPropertyValue('status') === 'CANCELLED' || !startDate) return;
    const tz = item.component.getFirstProperty('dtstart')?.getParameter('tzid') || zone;
    const start = timestamp(startDate, tz);
    const end = endDate ? timestamp(endDate, item.component.getFirstProperty('dtend')?.getParameter('tzid') || tz) : start;
    if (start >= until || Math.max(end, start + 1) <= now) return;
    rows.push({ start, end, allDay: startDate.isDate, title: String(item.summary || '').slice(0, 250) });
  }
  for (const event of masters) {
    if (event.component.getFirstPropertyValue('status') === 'CANCELLED' || !event.startDate) continue;
    if (!event.isRecurring()) {
      add(event, event.startDate, event.endDate);
      continue;
    }
    const exceptions = overrides.get(event.uid) || [];
    // Insert moved instances by their actual date, even if the original falls outside this week.
    const excluded = new Set();
    for (const ex of exceptions) {
      excluded.add(timestamp(ex.recurrenceId, ex.component.getFirstProperty('recurrence-id').getParameter('tzid') || zone));
      if (ex.startDate) add(ex, ex.startDate, ex.endDate);
    }
    const duration = event.duration.toSeconds() * 1000;
    const it = recurrenceIterator(event, now - duration);
    if (!it) continue;
    const tz = event.component.getFirstProperty('dtstart').getParameter('tzid') || zone;
    const first = rows.length;
    let count = 0;
    for (; count < 25000; count++) {
      const date = it.next();
      if (!date || date.toUnixTime() * 1000 > until + DAY) break;
      if (date.toUnixTime() * 1000 < now - DAY - duration) continue;
      if (excluded.has(timestamp(date, tz))) continue;
      const occurrence = event.getOccurrenceDetails(date);
      add(event, date, occurrence.endDate);
      // Later occurrences from this series cannot enter the first 100.
      if (rows.length - first >= 101) break;
    }
    if (count === 25000 && it.next()) partial = true;
  }
  rows.sort((a, b) => a.start - b.start || a.end - b.end);
  return { time: now, rows: rows.slice(0, 100), more: rows.length > 100, partial };
}

// Keep recurrence expansion off the HTTP event loop and bound its work.
function parseCalendar(text, now) {
  return new Promise((resolve, reject) => {
    const worker = new Worker(__filename, { workerData: { text, now }, resourceLimits: { maxOldGenerationSizeMb: 128 } });
    const timer = setTimeout(() => worker.terminate(), 4000);
    worker.once('message', resolve);
    worker.once('error', () => reject(Error('Invalid calendar')));
    worker.once('exit', () => {
      clearTimeout(timer);
      reject(Error('Calendar processing stopped'));
    });
  });
}
async function calendar(value) {
  const r = await fetch(calendarUrl(value), {
    signal: AbortSignal.timeout(6500), redirect: 'error', headers: { Accept: 'text/calendar' }
  });
  if (!r.ok || !r.body) throw Error('Calendar unavailable');
  const chunks = [];
  let bytes = 0;
  for await (const chunk of r.body) {
    bytes += chunk.length;
    if (bytes > 8 * 1024 * 1024) throw Error('Calendar too large');
    chunks.push(chunk);
  }
  const text = Buffer.concat(chunks).toString('utf8').trim();
  if (!text.startsWith('BEGIN:VCALENDAR') || !text.endsWith('END:VCALENDAR')) throw Error('Invalid calendar');
  return parseCalendar(text, Date.now());
}
if (!isMainThread && require.main === module) parentPort.postMessage(agenda(workerData.text, workerData.now));
module.exports = { calendarUrl, calendar, parseCalendar };
