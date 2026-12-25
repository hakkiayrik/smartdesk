const test = require('node:test');
const assert = require('node:assert/strict');
const net = require('node:net');
const { spawn } = require('node:child_process');

function freePort() {
  return new Promise((resolve) => {
    const probe = net.createServer().listen(0, '127.0.0.1', () => {
      const { port } = probe.address();
      probe.close(() => resolve(port));
    });
  });
}

test('static files are revalidated with 304 instead of being resent', async (t) => {
  const port = await freePort();
  // Report Linux so the test never touches the Mac media helper or its state files.
  const boot = "Object.defineProperty(process,'platform',{value:'linux'});require('./server.cjs')";
  const child = spawn(process.execPath, ['-e', boot], {
    cwd: __dirname,
    env: { ...process.env, SMARTDESK_HOST: '127.0.0.1', SMARTDESK_PORT: String(port) }
  });
  t.after(() => child.kill());
  await new Promise((resolve, reject) => {
    child.stdout.once('data', resolve);
    child.once('exit', () => reject(Error('Server did not start')));
  });
  const get = (headers) =>
    fetch('http://127.0.0.1:' + port + '/assets/icon.png', { headers });

  const first = await get({});
  assert.equal(first.status, 200);
  assert.ok((await first.arrayBuffer()).byteLength > 0);
  const tag = first.headers.get('etag');
  const modified = first.headers.get('last-modified');

  for (const headers of [{ 'If-None-Match': tag }, { 'If-Modified-Since': modified }]) {
    const again = await get(headers);
    assert.equal(again.status, 304);
    assert.equal((await again.arrayBuffer()).byteLength, 0);
  }
  assert.equal((await get({ 'If-None-Match': 'W/"old"', 'If-Modified-Since': modified })).status, 200);
});
