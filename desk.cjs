// Board, credentials and backups never enter the public files map.
const fs = require('node:fs');
const { calendar, calendarUrl } = require('./google-calendar.cjs');
const pairing = require('./pairing.cjs');
const path = require('node:path');
const { randomBytes, randomInt, createHash } = require('node:crypto');
const dir = process.env.SMARTDESK_DATA || path.join(__dirname, '.smartdesk', 'desk');
const file = (name) => path.join(dir, name + '.json');
const id = () => randomBytes(32).toString('hex');
const digest = (token) => createHash('sha256').update(token).digest('hex');
const day = (date) => new Date(date + 10800000).toISOString().slice(0, 10);
function read(name, fallback) {
  try {
    return JSON.parse(fs.readFileSync(file(name), 'utf8'));
  } catch (e) {
    if (e.code === 'ENOENT') return fallback;
    throw e;
  }
}
function write(name, data) {
  fs.mkdirSync(dir, { recursive: true, mode: 0o700 });
  const temp = file(name) + '.' + id();
  fs.writeFileSync(temp, JSON.stringify(data), { mode: 0o600, flag: 'wx' });
  fs.renameSync(temp, file(name));
}
const widgets = 'tasks notes calendar weather news prayer humidity focus watch markets todoist gcal'.split(' ');
function valid(s) {
  const obj = (o) => o && typeof o === 'object' && !Array.isArray(o);
  const str = (x) => typeof x === 'string';
  const timer = (t) => obj(t) && Number.isFinite(t.start) && Number.isFinite(t.elapsed);
  return (
    obj(s) &&
    Array.isArray(s.pages) &&
    s.pages.length === 3 &&
    s.pages.every(
      (page) =>
        Array.isArray(page) && page.every((w) => widgets.includes(w)) && new Set(page).size === page.length
    ) &&
    obj(s.fullWidth) &&
    typeof s.clock === 'boolean' &&
    Array.isArray(s.tasks) &&
    s.tasks.every((t) => obj(t) && str(t.text) && typeof t.done === 'boolean') &&
    Array.isArray(s.notes) &&
    s.notes.every(
      (n) => obj(n) && str(n.body) && str(n.title) && Number.isInteger(n.color) && n.color >= 0 && n.color < 5
    ) &&
    obj(s.events) &&
    Object.entries(s.events).every(
      ([k, v]) => /^\d{4}-\d{2}-\d{2}$/.test(k) && Array.isArray(v) && v.every(str)
    ) &&
    timer(s.focus) &&
    Number.isFinite(s.focus.minutes) &&
    timer(s.watch) &&
    obj(s.prayer) &&
    /^\d{3}$/.test(s.prayer.city) &&
    /^\d{1,6}$/.test(s.prayer.district) &&
    str(s.prayer.name) &&
    !s.prayer.days &&
    (!s.room ||
      (Number.isFinite(s.room.value) &&
        Number.isFinite(s.room.time) &&
        (s.room.temperature == null || Number.isFinite(s.room.temperature))))
  );
}
function current() {
  return read('board', { revision: 0, updated: 0, data: null });
}
function commit(data) {
  const prev = current();
  const doc = { revision: prev.revision + 1, updated: Date.now(), data };
  fs.mkdirSync(path.join(dir, 'backups'), { recursive: true, mode: 0o700 });
  const revision = String(doc.revision).padStart(10, '0');
  write('backups/change-' + revision, doc);
  write('backups/day-' + day(doc.updated), doc);
  write('board', doc);
  const files = fs.readdirSync(path.join(dir, 'backups')).sort().reverse();
  for (const kind of ['change-', 'day-']) {
    files
      .filter((f) => f.startsWith(kind) && f.endsWith('.json'))
      .slice(kind === 'day-' ? 30 : 20)
      .forEach((f) => fs.unlinkSync(path.join(dir, 'backups', f)));
  }
  return doc;
}
function issue(issuer) {
  const code = String(randomInt(10000000, 100000000));
  write('invite', { serial: id(), hash: digest(code), expires: Date.now() + 600000, left: 5, issuer });
  return code;
}
function pair(code) {
  const invite = read('invite');
  if (!invite || !invite.left || invite.expires <= Date.now()) return null;
  if (typeof code !== 'string' || digest(code) !== invite.hash) {
    invite.left--;
    write('invite', invite);
    return null;
  }
  fs.unlinkSync(file('invite'));
  const token = id();
  const users = read('devices', []);
  if (invite.issuer && !users.includes(invite.issuer)) return null;
  users.push(digest(token));
  write('devices', users.slice(-20));
  return token;
}
const caches = {};
async function cached(key, duration, load) {
  const cache = caches[key] || (caches[key] = {});
  if (cache.promise) return cache.promise;
  if (cache.until > Date.now()) {
    if (cache.data) return cache.data;
    throw Error('retry');
  }
  cache.promise = load()
    .then((data) => {
      cache.until = Date.now() + duration;
      return (cache.data = data);
    })
    .catch((err) => {
      cache.until = Date.now() + 15000;
      if (cache.data) return (cache.data = { ...cache.data, stale: true });
      throw err;
    })
    .finally(() => {
      cache.promise = null;
    });
  return cache.promise;
}
async function json(url, token) {
  const r = await fetch(url, {
    signal: AbortSignal.timeout(7500),
    redirect: 'error',
    headers: token ? { Authorization: 'Bearer ' + token } : {}
  });
  if (!r.ok) throw Error('feed');
  return r.json();
}
async function markets() {
  const d = await json('https://finans.truncgil.com/v4/today.json');
  if (!/^\d{4}-\d\d-\d\d \d\d:\d\d:\d\d$/.test(d.Update_Date)) throw Error('date');
  const time = Date.parse(d.Update_Date.replace(' ', 'T') + '+03:00');
  if (!Number.isFinite(time)) throw Error('date');
  return {
    time,
    rows: ['USD', 'EUR', 'GRA'].map((code) => {
      const { Buying: buy, Selling: sell, Change: change } = d[code];
      if (![buy, sell, change].every(Number.isFinite) || buy <= 0 || sell <= 0) throw Error('quote');
      return { code, buy, sell, change };
    })
  };
}
async function todoist(token) {
  const url = new URL('https://api.todoist.com/api/v1/tasks/filter');
  url.searchParams.set('query', '(today | overdue) & !assigned to: others');
  url.searchParams.set('lang', 'en');
  url.searchParams.set('limit', '100');
  const data = await json(url, token);
  if (!Array.isArray(data.results)) throw Error('tasks');
  const rows = data.results
    .filter((t) => typeof t.content === 'string' && /^[\w-]+$/.test(t.id))
    .map((t) => ({
      id: t.id,
      text: t.content,
      date: t.due?.date?.slice(0, 10) || '',
      priority: Number(t.priority) || 1
    }))
    .sort((a, b) => a.date.localeCompare(b.date) || b.priority - a.priority);
  return { time: Date.now(), rows, more: !!data.next_cursor };
}
function sensor(input) {
  const { temperature, humidity } = input;
  if (
    !Number.isFinite(temperature) ||
    temperature < -50 ||
    temperature > 85 ||
    !Number.isFinite(humidity) ||
    humidity < 0 ||
    humidity > 100
  )
    throw Error('sensor');
  write('sensor', { time: Date.now(), temperature, humidity });
}
async function api(req, res, url, host) {
  function send(status, data = {}) {
    res.writeHead(status, {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff'
    });
    res.end(JSON.stringify(data));
  }
  try {
    if (url === '/api/markets' && req.method === 'GET')
      return send(200, await cached('markets', 300000, markets));
    if (
      req.headers.host !== host ||
      req.headers['x-smartdesk'] !== 'board' ||
      (req.headers.origin && req.headers.origin !== 'http://' + host)
    )
      return send(403);
    const method = req.method;
    let body = {};
    if (method === 'POST' || method === 'PUT') {
      const length = Number(req.headers['content-length']);
      if (!length || length > 1048576) return send(413);
      const chunks = [];
      for await (const chunk of req) chunks.push(chunk);
      try {
        body = JSON.parse(Buffer.concat(chunks).toString());
      } catch {
        return send(400);
      }
      if (!body || typeof body !== 'object') return send(400);
    }
    if (url === '/api/pair' && method === 'POST') {
      const token = pair(body.code);
      return token ? send(200, { token }) : send(401);
    }
    const token = req.headers['x-device'] || '';
    const devices = read('devices', []);
    if (!token || !devices.includes(digest(token))) return send(401);
    if (url === '/api/invite' && method === 'POST') {
      const code = issue(digest(token));
      return send(200, { code, serial: read('invite').serial, image: pairing.qr(host, code).createDataURL(6, 24), ttl: 600 });
    }
    if (url === '/api/invite' && method === 'GET') {
      const invite = read('invite');
      const active = invite && invite.issuer === digest(token) && invite.expires > Date.now() && invite.left > 0;
      return send(200, { serial: active ? invite.serial : null });
    }
    if (url === '/api/unpair' && method === 'POST') {
      write(
        'devices',
        devices.filter((h) => h !== digest(token))
      );
      return send(200);
    }
    if (url === '/api/board') {
      const doc = current();
      if (method === 'GET') return send(200, doc);
      if (method === 'PUT') {
        if (body.revision !== doc.revision) return send(409, doc);
        if (!valid(body.data)) return send(422);
        return send(200, commit(body.data));
      }
    }
    if (url === '/api/room' && method === 'GET') return send(200, { reading: read('sensor', null) });
    if (method === 'GET' && (url === '/api/gcal' || url === '/api/todoist')) {
      const isCalendar = url === '/api/gcal';
      const service = isCalendar ? 'gcal' : 'todoist';
      const field = isCalendar ? 'url' : 'token';
      const credential = read(service)?.[field];
      if (!credential) {
        delete caches[service];
        return send(200, { setup: true });
      }
      const account = digest(credential);
      if (caches[service]?.account !== account) caches[service] = { account };
      const feed = await cached(service, isCalendar ? 300000 : 60000,
        () => isCalendar ? calendar(credential) : todoist(credential));
      if (read(service)?.[field] !== credential) return send(200, { setup: true });
      return send(200, feed);
    }
    send(405);
  } catch (e) {
    send(url === '/api/gcal' || url === '/api/todoist' || url === '/api/markets' ? 502 : 500);
  }
}
module.exports = { api, issue, valid, markets, todoist, sensor };
if (require.main === module)
  (async () => {
    const op = process.argv[2];
    if (op === 'pair') {
      const host = pairing.cliHost();
      const code = issue();
      if (!host.startsWith('127.') && !host.startsWith('localhost:'))
        console.log(pairing.qr(host, code).createASCII(1, 4));
      console.log('Tek kullanımlık kod (10 dakika)  ' + code);
    } else if (op === 'revoke') {
      write('devices', []);
      write('invite', {});
    } else if (op === 'sensor') sensor(JSON.parse(fs.readFileSync(0, 'utf8')));
    else if (op === 'calendar') {
      const url = calendarUrl(fs.readFileSync(0, 'utf8').trim());
      await calendar(url);
      write('gcal', { url });
      console.log('Google Takvim bağlandı. / Google Calendar connected.');
    } else if (op === 'calendar-off') {
      fs.rmSync(file('gcal'), { force: true });
      console.log('Google Takvim bağlantısı kaldırıldı. / Google Calendar disconnected.');
    } else if (op === 'todoist') {
      const token = fs.readFileSync(0, 'utf8').trim();
      if (!token) throw Error('token');
      await todoist(token);
      write('todoist', { token });
      console.log('Todoist bağlantısı doğrulandı.');
    } else if (op === 'restore') {
      const name = process.argv[3];
      if (!/^(day-\d{4}-\d\d-\d\d|change-\d{10})$/.test(name)) throw Error('name');
      const data = read('backups/' + name)?.data;
      if (!valid(data)) throw Error('data');
      console.log('Geri yüklenen sürüm', commit(data).revision);
    } else throw Error('command');
  })().catch(() => {
    console.error('İşlem tamamlanamadı. Girdiyi, veri dizinini ve bağlantıyı kontrol edin.');
    process.exitCode = 1;
  });
