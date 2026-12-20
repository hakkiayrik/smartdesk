const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const qrcode = require('qrcode-generator');

function defaultHost() {
  const wifi = (os.networkInterfaces().en0 || []).find((i) => i.family === 'IPv4' && !i.internal);
  return process.env.SMARTDESK_HOST || (wifi ? wifi.address : '127.0.0.1');
}
function cliHost() {
  let settings = '';
  try { settings = fs.readFileSync(path.join(__dirname, '.smartdesk', 'server.env'), 'utf8'); }
  catch (e) { if (e.code !== 'ENOENT') throw e; }
  const setting = (name) => process.env[name] || settings.match(new RegExp('^' + name + '=([\\w.-]+)', 'm'))?.[1];
  return (setting('SMARTDESK_HOST') || defaultHost()) + ':' + (setting('SMARTDESK_PORT') || 8787);
}
function qr(host, code) {
  if (!/^[a-z0-9.-]+:\d+$/i.test(host) || !/^\d{8}$/.test(code)) throw Error('Invalid invitation');
  const image = qrcode(0, 'M');
  // The fragment never enters the server access log or a referrer.
  image.addData('http://' + host + '/#pair=' + code);
  image.make();
  return image;
}
module.exports = { defaultHost, cliHost, qr };
