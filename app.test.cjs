// Exercise the dashboard's registered click, clock and weather callbacks.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const script = new vm.Script(fs.readFileSync(require.resolve('./app.js'), 'utf8'));
const start = Date.parse('2026-06-14T07:00:00Z');
function dashboard(values = new Map(), skew = 0) {
  const nodes = new Map(), handlers = {}, events = {}, requests = [];
  let renderedWeather;
  let now = start;
  function node() {
    return { style: {}, children: [], textContent: '', addEventListener() {}, setAttribute() {},
      focus() {}, removeAttribute() {}, hasAttribute: () => false, appendChild(child) { this.children.push(child); } };
  }
  for (const id of ['board', 'cards', 'dialog', 'hero', 'clock', 'page-bar', 'digits', 'date',
    'scene', 'overlay', 'warning', 'title', 'content', 'text', 'body', 'notes-list', 'focus-time', 'watch-time', 'tab-conflict']) nodes.set(id, node());
  const localStorage = { getItem: (key) => values.get(key) ?? null, setItem: (k, v) => values.set(k, v) };
  const key = 'smartdesk.v2';
  if (!values.has(key)) localStorage.setItem(key, JSON.stringify({ pages: [[], [], []], tasks: [], notes: [],
    events: {}, clock: true, focus: { minutes: 25, elapsed: 0, start: 0 }, watch: { elapsed: 0, start: 0 },
    prayer: { city: '539', district: '9545', name: 'Pendik' }, fullWidth: {}, clockOffset: -skew }));
  nodes.get('warning').hidden = nodes.get('tab-conflict').hidden = nodes.get('overlay').hidden = true;
  const navigator = { userAgent: 'test' };
  const window = { navigator, location: { protocol: 'http:' }, innerWidth: 600, innerHeight: 800,
    SmartLang: { text: (s) => s }, createNews: () => ({}),
    SmartSky: { palette: (ts, weather) => { renderedWeather = weather; return { sky: 'blue' }; }, url: 'https://weather.invalid' },
    addEventListener(type, fn) { events[type] = fn; }, createDesk: () => ({ index: () => 0, rendered() {}, start() {}, changed() {},
      paired: () => values.has('smartdesk.device'), canAdopt: () => true }) };
  const document = { body: node(), getElementById: (id) => nodes.get(id), createElement: node, documentElement: node(),
    querySelector: node, querySelectorAll: () => [], addEventListener(type, listener) { handlers[type] = listener; } };
  class Request {
    open(method, url) { this.url = url; }
    send() { requests.push(this); }
  }
  script.runInNewContext({ document, window, navigator, localStorage, XMLHttpRequest: Request,
    Date: class extends Date { static now() { return now + skew; } },
    setInterval(fn, ms) { if (ms === 1000) handlers.tick = fn; } });
  return {
    nodes, requests, events, weather: () => renderedWeather,
    submit() { handlers.submit({ preventDefault() {} }); },
    read: () => JSON.parse(localStorage.getItem(key)),
    click(action, value) { handlers.click({ target: { getAttribute: (k) => k === 'data-act' ? action : value } }); },
    advance(ms) { now += ms; handlers.tick(); }
  };
}

test('weekly forecast updates the open dialog and restores seven dated days from cache', () => {
  const values = new Map();
  const board = dashboard(values);
  board.click('forecast');
  assert.match(board.nodes.get('content').innerHTML, /alınıyor/);
  const firstDay = Date.parse('2026-06-13T21:00:00Z') / 1000;
  const time = Array.from({ length: 7 }, (_, i) => firstDay + i * 86400);
  const daily = { time, sunrise: time.map(t => t + 5 * 3600), sunset: time.map(t => t + 20 * 3600),
    weather_code: [0, 2, 3, 45, 61, 71, 95], temperature_2m_min: Array(7).fill(0),
    temperature_2m_max: Array(7).fill(18), precipitation_probability_max: [0, null, 20, 30, 40, 50, 60] };
  const req = board.requests.find(r => r.url === '/api/weather');
  req.status = 200;
  req.responseText = JSON.stringify({ current: { time: start / 1000, temperature_2m: 20,
    relative_humidity_2m: 50, apparent_temperature: 19, wind_speed_10m: 4, weather_code: 0, is_day: 1 }, daily });
  req.onload();
  const html = board.nodes.get('content').innerHTML;
  assert.equal((html.match(/scope="row"/g) || []).length, 7);
  for (const text of ['Bugün', '20 Haziran', 'Gök gürültülü', '0° / 18°', '%0', '—', '05:00', '20:00']) {
    assert.ok(html.includes(text), text);
  }
  const reopened = dashboard(values);
  reopened.click('forecast');
  assert.equal(reopened.nodes.get('content').innerHTML, html);
  reopened.advance(7 * 86400000);
  reopened.click('forecast');
  assert.doesNotMatch(reopened.nodes.get('content').innerHTML, /<table/);
});
