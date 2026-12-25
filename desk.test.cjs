const { test, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { Readable } = require('node:stream');
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'smartdesk-check-'));
process.env.SMARTDESK_DATA = dir;
const desk = require('./desk.cjs');
after(() => fs.rmSync(dir, { recursive: true, force: true }));
const board = {
  pages: [['calendar'], ['tasks', 'todoist'], ['markets']],
  tasks: [],
  notes: [],
  events: {},
  clock: true,
  fullWidth: {},
  prayer: { name: 'Pendik', city: '539', district: '9545' },
  watch: { start: 0, elapsed: 0 },
  focus: { start: 0, elapsed: 0, minutes: 25 }
};
async function api(path, method = 'GET', body = {}, token = '', origin = 'http://localhost:8787') {
  const bytes = Buffer.from(JSON.stringify(body));
  const req = Readable.from([bytes]);
  req.headers = {
    host: 'localhost:8787',
    origin,
    'x-smartdesk': 'board',
    'x-device': token,
    'content-length': String(bytes.length)
  };
  req.method = method;
  const response = {
    writeHead(status) {
      this.status = status;
    },
    end(s) {
      this.data = JSON.parse(s);
    }
  };
  await desk.api(req, response, '/api/' + path, 'localhost:8787');
  return response;
}
test('one-time pairing, revision checks, bounded backups, sensor access and revocation', async () => {
  const code = desk.issue();
  assert.equal((await api('board')).status, 401);
  assert.equal((await api('todoist')).status, 401);
  assert.equal((await api('room')).status, 401);
  assert.equal((await api('pair', 'POST', { code }, '', 'http://foreign.invalid')).status, 403);
  const { token } = (await api('pair', 'POST', { code })).data;
  assert.ok(token);
  assert.equal((await api('pair', 'POST', { code })).status, 401);
  const put = (revision, data) => api('board', 'PUT', { revision, data }, token);
  assert.equal((await put(0, { ...board, pages: [[], [], ['bad']] })).status, 422);
  for (let i = 0; i < 23; i++) assert.equal((await put(i, board)).data.revision, i + 1);
  assert.equal((await put(2, board)).status, 409);
  assert.equal((await api('board', 'GET', {}, token)).data.revision, 23);
  assert.equal(fs.readdirSync(path.join(dir, 'backups')).filter((f) => f.startsWith('change-')).length, 20);
  assert.equal(fs.statSync(path.join(dir, 'board.json')).mode & 0o777, 0o600);
  assert.throws(() => desk.sensor({ temperature: 20, humidity: 200 }));
  desk.sensor({ temperature: 20, humidity: 49 });
  assert.equal((await api('room', 'GET', {}, token)).data.reading.humidity, 49);
  await api('unpair', 'POST', {}, token);
  assert.equal((await api('board', 'GET', {}, token)).status, 401);
});
test('price and task feeds forward only relevant fields', async (t) => {
  t.mock.method(global, 'fetch', async (url, options) => {
    const row = { Buying: 10, Selling: 11, Change: -1 };
    if (String(url).includes('truncgil'))
      return {
        ok: true,
        json: async () => ({ Update_Date: '2026-12-20 15:00:00', USD: row, EUR: row, GRA: row })
      };
    assert.equal(options.headers.Authorization, 'Bearer test');
    assert.equal(url.pathname, '/api/v1/tasks/filter');
    return {
      ok: true,
      json: async () => ({
        results: [{ id: 'a1', content: 'Test', description: 'private', due: { date: '2026-12-20' } }]
      })
    };
  });
  assert.equal((await desk.markets()).rows.length, 3);
  assert.deepEqual((await desk.todoist('test')).rows, [
    { id: 'a1', text: 'Test', date: '2026-12-20', priority: 1 }
  ]);
});
test('QR invitations require pairing, are single use and expire with issuer access', async () => {
  assert.equal((await api('invite', 'POST')).status, 401);
  const owner = (await api('pair', 'POST', { code: desk.issue() })).data.token;
  assert.equal((await api('invite', 'POST', {}, owner, 'https://foreign.invalid')).status, 403);
  const invitation = (await api('invite', 'POST', {}, owner)).data;
  assert.match(invitation.image, /^data:image\/gif;base64,/);
  assert.match(invitation.code, /^\d{8}$/);
  assert.equal(invitation.ttl, 600);
  assert.equal((await api('invite', 'GET', {}, owner)).data.serial, invitation.serial);
  assert.equal((await api('pair', 'POST', { code: invitation.code })).status, 200);
  assert.equal((await api('pair', 'POST', { code: invitation.code })).status, 401);
  assert.equal((await api('invite', 'GET', {}, owner)).data.serial, null);
  const next = (await api('invite', 'POST', {}, owner)).data;
  await api('unpair', 'POST', {}, owner);
  assert.equal((await api('pair', 'POST', { code: next.code })).status, 401);
  const expiring = desk.issue();
  const pathToInvite = path.join(dir, 'invite.json');
  const stored = JSON.parse(fs.readFileSync(pathToInvite));
  fs.writeFileSync(pathToInvite, JSON.stringify({ ...stored, expires: Date.now() - 1 }));
  assert.equal((await api('pair', 'POST', { code: expiring })).status, 401);
  const limited = desk.issue();
  for (let n = 0; n < 5; n++) await api('pair', 'POST', { code: '00000000' });
  assert.equal((await api('pair', 'POST', { code: limited })).status, 401);
});

test('Google Calendar stays private and disconnecting drops cached results', async (t) => {
  assert.equal(desk.valid({ ...board, pages: [['calendar', 'gcal'], [], []] }), true);
  const owner = (await api('pair', 'POST', { code: desk.issue() })).data.token;
  assert.equal((await api('gcal')).status, 401);
  assert.deepEqual((await api('gcal', 'GET', {}, owner)).data, { setup: true });
  const config = path.join(dir, 'gcal.json');
  const url = 'https://calendar.google.com/calendar/ical/demo%40example.org/private-test/basic.ics';
  fs.writeFileSync(config, JSON.stringify({ url }));
  const timestamp = new Date(Date.now() + 3600000).toISOString().replace(/[-:]/g, '').slice(0, 15);
  const fetch = t.mock.method(global, 'fetch', async (address, options) => {
    assert.equal(address, url);
    assert.equal(options.redirect, 'error');
    return new Response(['BEGIN:VCALENDAR','VERSION:2.0','BEGIN:VEVENT','UID:demo',
      'DTSTART:' + timestamp + 'Z','SUMMARY:Meeting','DESCRIPTION:Not shared','LOCATION:Private',
      'END:VEVENT','END:VCALENDAR'].join('\r\n'));
  });
  const feed = await api('gcal', 'GET', {}, owner);
  assert.equal(feed.status, 200);
  assert.equal(feed.data.rows[0].title, 'Meeting');
  assert.deepEqual(Object.keys(feed.data.rows[0]).sort(), ['allDay', 'end', 'start', 'title']);
  assert.doesNotMatch(JSON.stringify(feed.data), /private|Not shared|example.org/i);
  await api('gcal', 'GET', {}, owner);
  assert.equal(fetch.mock.callCount(), 1);
  fs.unlinkSync(config);
  assert.deepEqual((await api('gcal', 'GET', {}, owner)).data, { setup: true });
});

test('Todoist fetches and caches tasks per account, including concurrent account changes', async (t) => {
  const owner = (await api('pair', 'POST', { code: desk.issue() })).data.token;
  const config = path.join(dir, 'todoist.json');
  const select = (token) => fs.writeFileSync(config, JSON.stringify({ token }));
  const get = () => api('todoist', 'GET', {}, owner).then((response) => response.data);
  const calls = [];
  let release, started;
  const inFlight = new Promise((resolve) => { started = resolve; });
  t.mock.method(global, 'fetch', async (url, options) => {
    const account = options.headers.Authorization.slice(7);
    calls.push(account);
    if (account === 'pending') {
      started();
      await new Promise((resolve) => { release = resolve; });
    }
    return { ok: true, json: async () => ({ results: [{ id: 'task', content: account }] }) };
  });
  select('first');
  assert.equal((await get()).rows[0].text, 'first');
  select('second');
  assert.equal((await get()).rows[0].text, 'second');
  assert.equal((await get()).rows[0].text, 'second');
  select('pending');
  const oldRequest = get();
  await inFlight;
  select('current');
  try { assert.equal((await get()).rows[0].text, 'current'); }
  finally { release(); }
  assert.deepEqual(await oldRequest, { setup: true });
  assert.equal((await get()).rows[0].text, 'current');
  fs.unlinkSync(config);
  assert.deepEqual(await get(), { setup: true });
  select('current');
  await get();
  assert.deepEqual(calls, ['first', 'second', 'pending', 'current', 'current']);
});
