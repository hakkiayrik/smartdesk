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
