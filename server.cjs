// Serve only the explicit public assets. Private board data uses the paired API.
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const pairing = require('./pairing.cjs');
const sky = require('./sky.js');
const rss = require('./rss.cjs');
const desk = require('./desk.cjs');
const media = process.platform === 'darwin' ? require('./media.cjs') : null;
const port = Number(process.env.SMARTDESK_PORT || 8787);
const files = new Map([
  ['/', 'text/html; charset=utf-8'],
  ['/style.css', 'text/css; charset=utf-8'],
  ['/language.js', 'application/javascript; charset=utf-8'],
  ['/sky.js', 'application/javascript; charset=utf-8'],
  ['/news.js', 'application/javascript; charset=utf-8'],
  ['/desk.js', 'application/javascript; charset=utf-8'],
  ['/standby.js', 'application/javascript; charset=utf-8'],
  ['/board-storage.js', 'application/javascript; charset=utf-8'],
  ['/app.js', 'application/javascript; charset=utf-8'],
  ['/prayer-data.js', 'application/javascript; charset=utf-8'],
  ['/assets/clock.woff', 'font/woff'],
  ['/assets/Outfit-LICENSE.txt', 'text/plain; charset=utf-8'],
  ['/assets/alpine-day.jpg', 'image/jpeg'],
  ['/assets/alpine-night.jpg', 'image/jpeg'],
  ['/assets/coast-day.jpg', 'image/jpeg'],
  ['/assets/coast-night.jpg', 'image/jpeg'],
  ['/assets/forest-day.jpg', 'image/jpeg'],
  ['/assets/forest-night.jpg', 'image/jpeg'],
  ['/assets/dunes-day.jpg', 'image/jpeg'],
  ['/assets/dunes-night.jpg', 'image/jpeg'],
  ['/assets/silk-day.jpg', 'image/jpeg'],
  ['/assets/silk-night.jpg', 'image/jpeg'],
  ['/assets/icon.png', 'image/png']
]);
const local = (url) => path.join(__dirname, url === '/' ? 'index.html' : url);

// Keep HTML, CSS and scripts from the same release even on legacy AppCache.
// Only include the public resources explicitly referenced by index.html.
let release;
function dashboard() {
  const urls = Array.from(files.keys());
  const revision = urls.map((url) => fs.statSync(local(url)).mtimeMs).join('-');
  if (release && release.revision === revision) return release;
  function source(url) {
    if (!files.has(url)) throw new Error('Unknown public file');
    return fs.readFileSync(local(url), 'utf8');
  }
  const page = source('/')
    .replace('<link rel="stylesheet" href="style.css" />', () => '<style>' + source('/style.css') + '</style>')
    .replace(/<script src="([\w-]+\.js)"><\/script>/g, (_, name) =>
      '<script>\n' + source('/' + name).replace(/<\/script/gi, '<\\/script') + '\n</script>');
  const offline = ['/', '/assets/icon.png', '/assets/clock.woff', '/assets/Outfit-LICENSE.txt']
    .concat(urls.filter((url) => url.endsWith('.jpg')));
  release = {
    revision, page,
    fresh: page.replace(' manifest="smartdesk.manifest"', ''),
    manifest: 'CACHE MANIFEST\n# inline-' + revision + '\nCACHE:\n' + offline.join('\n') + '\nNETWORK:\n*\n'
  };
  return release;
}
// no-cache makes browsers revalidate; validators let us answer 304 instead of resending.
function sendFile(url, request, response) {
  fs.stat(local(url), (missing, stat) => {
    if (missing) return response.writeHead(404).end();
    const tag = 'W/"' + stat.size + '-' + Math.floor(stat.mtimeMs) + '"';
    const modified = stat.mtime.toUTCString();
    response.setHeader('ETag', tag);
    response.setHeader('Last-Modified', modified);
    const known = request.headers['if-none-match'];
    if (known ? known === tag : request.headers['if-modified-since'] === modified)
      return response.writeHead(304).end();
    fs.readFile(local(url), (error, data) => {
      if (error) return response.writeHead(404).end();
      response.writeHead(200, { 'Content-Type': files.get(url) });
      response.end(data);
    });
  });
}
// Let older Safari clients use the server's TLS connection to the timetable service.
async function liveData(url, response) {
  try {
    const weather = url === '/api/weather';
    const endpoint = weather ? sky.url : 'https://ezanvakti.emushaf.net' + url.slice(4);
    const upstream = await fetch(endpoint, {
      signal: AbortSignal.timeout(6500),
      redirect: 'error'
    });
    if (!upstream.ok) throw new Error('Feed unavailable');
    const rows = await upstream.json();
    if (weather ? !rows.current : !Array.isArray(rows)) throw new Error('Invalid feed');
    response.writeHead(200, {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': weather ? 'private, max-age=300' : 'private, max-age=3600'
    });
    response.end(JSON.stringify(rows));
  } catch {
    response.writeHead(502).end();
  }
}
const server = http.createServer((request, response) => {
  const url = request.url.split('?')[0];
  response.setHeader('X-Frame-Options', 'DENY');
  response.setHeader('Referrer-Policy', 'no-referrer');
  if (/^\/api\/(pair|invite|unpair|board|room|markets|todoist|gcal)$/.test(url))
    return desk.api(request, response, url, host + ':' + port);
  if (url === '/api/news') return rss.api(request, response, host + ':' + port);
  if (url === '/api/media' && media) return media(request, response, host + ':' + port);
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    response.writeHead(405).end();
    return;
  }
  response.setHeader('Cache-Control', 'no-cache');
  if (/^\/api\/(weather|ilceler\/5[0-8]\d|vakitler\/\d{1,6})$/.test(url)) {
    liveData(url, response);
  } else if (url === '/' || url === '/ipad' || url === '/index.html' || url === '/smartdesk.manifest') {
    const manifest = url === '/smartdesk.manifest';
    const fresh = url === '/ipad' || url === '/index.html';
    try {
      const build = dashboard();
      const body = manifest ? build.manifest : fresh ? build.fresh : build.page;
      if (!manifest) response.setHeader('X-SmartDesk-Media', media ? 'mac' : 'off');
      if (fresh) response.setHeader('Cache-Control', 'no-store');
      response.writeHead(200, {
        'Content-Type': manifest ? 'text/cache-manifest' : files.get('/'),
        'Content-Length': Buffer.byteLength(body)
      });
      response.end(request.method === 'HEAD' ? undefined : body);
    } catch (error) {
      console.error('SmartDesk page error', error.message);
      response.writeHead(503).end();
    }
  } else if (files.has(url)) {
    sendFile(url, request, response);
  } else response.writeHead(404).end();
});
const host = pairing.defaultHost();
server.on('error', (err) => {
  console.error(
    err.code === 'EADDRINUSE'
      ? 'Bu adres zaten kullanımda. SmartDesk açıksa mevcut pencereyi kullanın.'
      : err.message
  );
  process.exitCode = 1;
});
server.listen(port, host, () => {
  console.log('SmartDesk   http://' + host + ':' + port + '/');
  if (media) media.checkAtStartup();
  console.log(
    host !== '127.0.0.1'
      ? 'Aynı Wi-Fi ağındaki iPad’de bu adresi Safari ile açın.'
      : 'Yerel ağ bulunamadı. Wi-Fi bağlantısını kontrol edip yeniden başlatın.'
  );
  console.log('Sunucuyu durdurmak için Control + C tuşlarına basın.');
});
