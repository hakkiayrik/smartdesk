// Pairing is initiated locally. No arbitrary command or script comes from the browser.
const fs = require('node:fs');
const path = require('node:path');
const { randomInt, randomBytes, timingSafeEqual } = require('node:crypto');
const { execFile, spawnSync } = require('node:child_process');
const dir = path.join(__dirname, '.smartdesk');
const helper = path.join(dir, 'SmartDeskMedia');
const pinPath = path.join(dir, 'pair.json');
const tokenPath = path.join(dir, 'remote');
const read = (file) => {
  try {
    return fs.readFileSync(file, 'utf8');
  } catch {
    return '';
  }
};
const equal = (a, b) =>
  a.length > 0 && a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));
const write = (file, data) => fs.writeFileSync(file, data, { mode: 0o600 });
function beginPairing() {
  fs.mkdirSync(dir, { recursive: true, mode: 0o700 });
  const source = path.join(__dirname, 'media-keys.m');
  if (!fs.existsSync(helper) || fs.statSync(source).mtimeMs > fs.statSync(helper).mtimeMs) {
    const build = spawnSync(
      '/usr/bin/clang',
      ['-fobjc-arc', '-framework', 'AppKit', '-framework', 'CoreGraphics', source, '-o', helper],
      { stdio: 'inherit' }
    );
    if (build.status !== 0) throw new Error('Medya yardımcısı derlenemedi.');
  }
  if (spawnSync(helper, ['permission']).status !== 0) {
    console.log(
      'Mac’te Sistem Ayarları → Gizlilik ve Güvenlik → Erişilebilirlik bölümünde macOS’un gösterdiği uygulamaya izin verin.'
    );
  }
  const pin = String(randomInt(100000, 1000000));
  write(pinPath, JSON.stringify({ pin, expires: Date.now() + 300000, attempts: 5 }));
  console.log('\nSmartDesk müzik eşleştirme kodu    ' + pin + '\n');
  console.log('5 dakika içinde iPad’de nota simgesine dokunup bu kodu girin. Kod tek kullanımlıktır.');
}
if (require.main === module) beginPairing();

let busy = false,
  allowAt = 0;
module.exports = function media(req, res, authority) {
  res.setHeader('Cache-Control', 'no-store');
  function finish(status, body = '') {
    res.writeHead(status, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end(body);
  }
  if (req.method !== 'POST') return finish(405);
  // Legacy Safari may omit Origin. Cross-origin callers cannot set this custom header without preflight.
  if (
    req.headers.host !== authority ||
    req.headers['x-smartdesk'] !== 'media' ||
    (req.headers.origin && req.headers.origin !== 'http://' + authority)
  )
    return finish(403);
  if (!/^[1-9][0-9]?$/.test(req.headers['content-length'] || '')) return finish(400);
  let message = '';
  req.setEncoding('utf8');
  req.on('data', (chunk) => {
    message += chunk;
  });
  req.on('end', () => {
    if (/^\d{6}$/.test(message)) {
      let pair;
      try {
        pair = JSON.parse(read(pinPath));
      } catch {
        return finish(410);
      }
      if (Date.now() >= pair.expires || pair.attempts <= 0) return finish(410);
      if (!equal(pair.pin, message)) {
        pair.attempts--;
        write(pinPath, JSON.stringify(pair));
        return finish(401);
      }
      const token = randomBytes(32).toString('hex');
      write(tokenPath, token);
      fs.unlinkSync(pinPath);
      return finish(200, token);
    }
    const match = /^(toggle|next|previous|unlink) ([a-f0-9]{64})$/.exec(message);
    if (!match || !equal(read(tokenPath), match[2])) return finish(401);
    if (match[1] === 'unlink') {
      fs.unlinkSync(tokenPath);
      return finish(204);
    }
    if (busy || Date.now() < allowAt) return finish(429);
    busy = true;
    allowAt = Date.now() + 350;
    execFile(helper, [match[1]], { timeout: 3000 }, (error) => {
      busy = false;
      finish(!error ? 204 : error.code === 3 ? 403 : 503);
    });
  });
};

// The macOS permission applies to the application that launched the helper.
// Check it in the actual server process, without posting any media keys.
module.exports.checkAtStartup = function () {
  if (!fs.existsSync(tokenPath)) return;
  const ready = spawnSync(helper, ['check'], { timeout: 2500 }).status === 0;
  console.log(ready ? 'Müzik kontrolü hazır.' :
    'Müzik kontrolü için Muzik.command ile Erişilebilirlik iznini kontrol edin.');
  try {
    write(path.join(dir, 'media-status'), ready ? 'ready' : 'needs-permission');
  } catch {
    // Read-only installations can still serve the dashboard.
  }
};
