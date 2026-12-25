const test = require('node:test');
const assert = require('node:assert/strict');
const { boardStore } = require('./board-storage.js');

function tabs() {
  const values = new Map();
  const storage = {
    getItem: (k) => values.get(k) ?? null,
    setItem: (k, v) => values.set(k, v)
  };
  const writes = [];
  function tab() {
    const statuses = [];
    const store = boardStore(storage, (write) => writes.push(write), (status) => statuses.push(status));
    store.read();
    return { store, statuses };
  }
  return { storage, tab, flush() { while (writes.length) writes.shift()(); } };
}

test('overlapping board saves keep the winner and require a choice before replacing it', () => {
  const { storage, tab, flush } = tabs();
  const a = tab(), b = tab();
  a.store.save('first note');
  b.store.save('other note');
  flush();
  assert.equal(storage.getItem('smartdesk.v2'), 'first note');
  assert.equal(b.statuses.at(-1), 'conflict');
  assert.equal(b.store.current(), false);
  b.store.save('other note', true);
  a.store.save('newer note');
  flush();
  assert.equal(storage.getItem('smartdesk.v2'), 'other note');
  assert.equal(storage.getItem('smartdesk.before-tab-sync'), 'first note');
  assert.equal(a.statuses.at(-1), 'conflict');
});

test('a tab coalesces rapid saves and reads an existing dashboard', () => {
  const { storage, tab, flush } = tabs();
  storage.setItem('smartdesk.v2', 'old');
  const { store } = tab();
  assert.equal(store.read(), 'old');
  store.save('draft');
  store.save('final');
  flush();
  assert.equal(storage.getItem('smartdesk.v2'), 'final');
  assert.equal(store.current(), true);
});
