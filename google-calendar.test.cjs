const { test } = require('node:test');
const assert = require('node:assert/strict');
const { calendarUrl, parseCalendar } = require('./google-calendar.cjs');

test('only Google Calendar feed URLs without extra credentials or redirects', () => {
  const valid = 'https://calendar.google.com/calendar/ical/demo%40example.org/private-test/basic.ics';
  assert.equal(calendarUrl(valid), valid);
  for (const url of [valid.replace('https:', 'http:'), valid.replace('.com/', '.com.example.org/'),
    valid + '?x=1', valid.replace('calendar.google', 'a@calendar.google'), 'https://calendar.google.com/'])
    assert.throws(() => calendarUrl(url));
});

test('calendar covers seven Turkish dates, recurrence changes, exclusions, all-day and timezone boundaries', async () => {
  const now = Date.parse('2026-06-14T07:00:00Z');
  const feed = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'X-WR-TIMEZONE:Europe/Istanbul',
    'BEGIN:VEVENT', 'UID:1', 'DTSTART:20260613T080000Z', 'DTEND:20260613T090000Z',
    'RRULE:FREQ=DAILY;COUNT=6', 'SUMMARY:Daily', 'EXDATE:20260615T080000Z', 'END:VEVENT',
    'BEGIN:VEVENT', 'UID:1', 'RECURRENCE-ID:20260616T080000Z', 'DTSTART:20260616T093000Z',
    'DTEND:20260616T100000Z', 'SUMMARY:Moved', 'END:VEVENT',
    'BEGIN:VEVENT', 'UID:1', 'RECURRENCE-ID:20260617T080000Z', 'STATUS:CANCELLED', 'END:VEVENT',
    'BEGIN:VEVENT', 'UID:2', 'DTSTART;VALUE=DATE:20260614', 'DTEND;VALUE=DATE:20260615',
    'SUMMARY:All day', 'END:VEVENT',
    'BEGIN:VEVENT', 'UID:3', 'DTSTART;TZID=America/New_York:20260614T093000',
    'DTEND;TZID=America/New_York:20260614T103000', 'SUMMARY:New York', 'END:VEVENT',
    'BEGIN:VEVENT', 'UID:4', 'DTSTART:20260621T000000', 'SUMMARY:Too late', 'END:VEVENT',
    'BEGIN:VEVENT', 'UID:5', 'DTSTART:20260614T060000Z', 'DTEND:20260614T073000Z',
    'SUMMARY:Ongoing', 'END:VEVENT', 'END:VCALENDAR'
  ].join('\r\n');
  const { rows } = await parseCalendar(feed, now);
  assert.deepEqual(rows.map((row) => row.title), ['All day', 'Ongoing', 'Daily', 'New York', 'Moved', 'Daily']);
  assert.equal(rows[0].allDay, true);
  assert.equal(rows[0].start, Date.parse('2026-06-13T21:00:00Z'));
  assert.equal(rows[3].start, Date.parse('2026-06-14T13:30:00Z'));
  assert.equal(rows[4].start, Date.parse('2026-06-16T09:30:00Z'));
  await assert.rejects(parseCalendar('invalid', now));
});
