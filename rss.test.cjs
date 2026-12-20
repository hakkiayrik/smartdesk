const { test } = require('node:test');
const assert = require('node:assert/strict');
const { Readable } = require('node:stream');
const { promisify } = require('node:util');
const dns = require('node:dns');
const https = require('node:https');
const rss = require('./rss.cjs');

test('only HTTPS feeds with a hostname and no credentials are accepted', () => {
  const good = 'https://news.example.org/feed.xml?lang=tr';
  assert.equal(rss.feedUrl(good).href, good);
  for (const address of [
    'http://news.example.org', 'https://localhost/', 'https://router.local/feed',
    'https://127.0.0.1/', 'https://[::1]/', 'https://news.example.org:8443/feed',
    'https://user:pass@news.example.org/', 'file:///etc/hosts', 'https://news.example.org/#fragment'
  ]) assert.throws(() => rss.feedUrl(address));
});

test('the HTTPS socket uses a checked public IPv4 address', async (t) => {
  let addresses = ['127.0.0.1', '10.0.0.1', '169.254.0.1', '172.16.0.2', '100.64.0.1', '::1'];
  t.mock.method(dns, 'lookup', (host, options, cb) =>
    cb(null, addresses.map((address) => ({ address, family: 4 }))));
  const lookup = promisify(rss.lookup);
  await assert.rejects(lookup('news.example.org', {}));
  addresses.push('93.184.216.34');
  assert.equal(await lookup('news.example.org', {}), '93.184.216.34');
});

function stream(data, type = 'application/rss+xml', statusCode = 200) {
  const response = Readable.from([Buffer.from(data)]);
  response.headers = { 'content-type': type };
  response.statusCode = statusCode;
  return response;
}

test('accept XML feeds, reject redirects, DTDs, HTML and oversized responses', async () => {
  const xml = '<rss version="2.0"><channel/></rss>';
  assert.equal(await rss.readFeed(stream(xml, 'text/xml; charset=utf-8')), xml);
  const atom = '<feed xmlns="http://www.w3.org/2005/Atom"></feed>';
  assert.equal(await rss.readFeed(stream(atom, 'application/atom+xml')), atom);
  for (const response of [
    stream(xml, 'text/xml', 302), stream(xml, 'text/html'), stream('<html></html>'),
    stream('<!DOCTYPE rss>' + xml), stream(xml + ' '.repeat(1000001))
  ]) await assert.rejects(rss.readFeed(response));
});

test('RSS API checks the request and does not reuse browser credentials or cache the feed', async (t) => {
  const authority = 'localhost:8787';
  const url = 'https://news.example.org/feed';
  const xml = '<rss version="2.0"><channel/></rss>';
  const get = t.mock.method(https, 'get', (address, options, cb) => {
    assert.equal(address.href, url);
    assert.equal(options.lookup, rss.lookup);
    assert.equal(options.agent, false);
    assert.deepEqual(Object.keys(options.headers), ['Accept']);
    cb(stream(xml));
    return { on() {} };
  });
  async function call(method, overrides = {}) {
    const req = Readable.from([Buffer.from(url)]);
    req.method = method;
    req.headers = {
      host: authority, origin: 'http://' + authority, 'x-smartdesk': 'rss',
      'content-length': String(url.length), cookie: 'test', ...overrides
    };
    const res = {
      writeHead(status, headers) { this.status = status; this.headers = headers; },
      end(body) { this.body = body; }
    };
    await rss.api(req, res, authority);
    return res;
  }
  assert.equal((await call('GET')).status, 405);
  assert.equal((await call('POST', { origin: 'https://other.example.org' })).status, 403);
  assert.equal((await call('POST', { 'x-smartdesk': '' })).status, 403);
  assert.equal((await call('POST', { 'content-length': '99999' })).status, 413);
  assert.equal(get.mock.callCount(), 0);
  const response = await call('POST');
  assert.equal(response.status, 200);
  assert.equal(response.headers['cache-control'] || response.headers['Cache-Control'], 'no-store');
  assert.equal(response.body, xml);
  assert.equal(get.mock.callCount(), 1);
});
