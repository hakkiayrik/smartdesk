// The address comes from the current browser. Never persist it or forward its headers.
const https = require('node:https');
const dns = require('node:dns');
const { BlockList, isIPv4, isIP } = require('node:net');
const { networkInterfaces } = require('node:os');

const blocked = new BlockList();
for (const range of [
  '0.0.0.0/8', '10.0.0.0/8', '100.64.0.0/10', '127.0.0.0/8', '169.254.0.0/16',
  '172.16.0.0/12', '192.0.0.0/24', '192.0.2.0/24', '192.88.99.0/24', '192.168.0.0/16',
  '198.18.0.0/15', '198.51.100.0/24', '203.0.113.0/24', '224.0.0.0/4', '240.0.0.0/4'
]) {
  const [address, prefix] = range.split('/');
  blocked.addSubnet(address, Number(prefix));
}

function feedUrl(value) {
  if (typeof value !== 'string' || value.length > 2048 || !/^https:\/\//i.test(value) ||
      /[\s\\#]/.test(value) || value.split('/')[2].includes('@')) throw Error('URL');
  const url = new URL(value);
  if (url.port || url.username || url.password || isIP(url.hostname) ||
      !/^(?:[a-z0-9-]+\.)+[a-z][a-z0-9-]*$/.test(url.hostname) ||
      /\.(localhost|local|internal|home|lan)$/.test(url.hostname)) throw Error('URL');
  return url;
}

// Validate the very address used by the socket. No second resolution or redirects.
function lookup(host, options, callback) {
  dns.lookup(host, { family: 4, all: true }, (err, records) => {
    if (err) return callback(err);
    const own = Object.values(networkInterfaces()).flat().map((entry) => entry.address);
    const record = records.find(({ address }) =>
      isIPv4(address) && !blocked.check(address) && !own.includes(address));
    if (!record) return callback(Error('Address unavailable'));
    callback(null, record.address, 4);
  });
}

async function readFeed(response) {
  const limit = 1000000;
  const type = (response.headers['content-type'] || '').split(';')[0].trim();
  if (response.statusCode !== 200 || !/^(?:text\/(?:xml|plain)|application\/(?:xml|rss\+xml|atom\+xml|rdf\+xml))$/i.test(type) ||
      Number(response.headers['content-length']) > limit) throw Error('Feed unavailable');
  let size = 0;
  const chunks = [];
  for await (const chunk of response) {
    size += chunk.length;
    if (size > limit) throw Error('Too large');
    chunks.push(chunk);
  }
  const xml = Buffer.concat(chunks).toString('utf8');
  if (/<!DOCTYPE|<!ENTITY/i.test(xml) || !/<(?:rss|feed|rdf:RDF)[\s>]/i.test(xml)) throw Error('Invalid feed');
  return xml;
}

function download(url) {
  return new Promise((resolve, reject) => {
    const req = https.get(url, {
      lookup, family: 4, agent: false, signal: AbortSignal.timeout(7000),
      headers: { Accept: 'application/rss+xml, application/atom+xml, application/xml, text/xml' }
    }, (response) => {
      readFeed(response).then(resolve, reject).finally(() => response.destroy());
    });
    req.on('error', reject);
  });
}

let active = 0;
async function api(req, res, authority) {
  const send = (status, text = '') => {
    res.writeHead(status, {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff'
    });
    res.end(text);
  };
  if (req.method !== 'POST') return send(405);
  if (req.headers.host !== authority || req.headers['x-smartdesk'] !== 'rss' ||
      (req.headers.origin && req.headers.origin !== 'http://' + authority)) return send(403);
  if (active >= 4) return send(429);
  if (!(Number(req.headers['content-length']) <= 8192)) return send(413);
  active++;
  try {
    const chunks = [];
    for await (const chunk of req) chunks.push(chunk);
    const url = feedUrl(Buffer.concat(chunks).toString('utf8'));
    try {
      return send(200, await download(url));
    } catch {
      return send(502);
    }
  } catch {
    return send(400);
  } finally {
    active--;
  }
}

module.exports = { api, feedUrl, lookup, readFeed };
