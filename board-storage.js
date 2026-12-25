// Keep the v2 board readable by old installations. A short IndexedDB read/write
// transaction serializes the compare-and-write across tabs, including over HTTP.
(function (root) {
  'use strict';
  function serializeWrites(database) {
    var connection, opening, waiting = [];
    function run(job) {
      var tx;
      try {
        tx = connection.transaction('writers', 'readwrite');
        tx.objectStore('writers').get('board').onsuccess = job.write;
        tx.onabort = job.failed;
      } catch (e) { job.failed(); }
    }
    return function (write, failed) {
      var job = { write: write, failed: failed };
      if (!database) return write(); // Legacy storage still checks the last observed board.
      if (connection) return run(job);
      waiting.push(job);
      if (opening) return;
      try {
        opening = database.open('smartdesk-board-writers', 1);
        opening.onupgradeneeded = function () { opening.result.createObjectStore('writers'); };
        opening.onsuccess = function () {
          connection = opening.result;
          connection.onversionchange = function () { connection.close(); connection = null; };
          opening = null;
          waiting.splice(0).forEach(run);
        };
        opening.onerror = function () {
          opening = null;
          waiting.splice(0).forEach(function (item) { item.failed(); });
        };
      } catch (e) {
        opening = null;
        waiting.splice(0).forEach(function (item) { item.failed(); });
      }
    };
  }
  function boardStore(storage, serialize, status) {
    var key = 'smartdesk.v2', base, pending, writing = false;
    function unchanged() {
      try { return storage.getItem(key) === base; }
      catch (e) { return false; }
    }
    return {
      read: function () {
        base = storage.getItem(key);
        return base || storage.getItem('smartdesk.v1');
      },
      unchanged: unchanged,
      pending: function () { return writing; },
      current: function () { return !writing && unchanged(); },
      save: function (value, replace) {
        try {
          if (!writing && value === base && unchanged()) return;
          pending = { value: value, expected: replace ? storage.getItem(key) : base, replace: replace };
          if (writing) return;
          writing = true;
          serialize(function () {
            writing = false;
            try {
              var next = pending, latest = storage.getItem(key);
              if (latest !== next.value) {
                if (next.expected !== latest) return status('conflict');
                if (next.replace && latest !== null) storage.setItem('smartdesk.before-tab-sync', latest);
                storage.setItem(key, next.value);
              }
              base = next.value;
              status('saved');
            } catch (e) { status('error'); }
          }, function () { writing = false; status('error'); });
        } catch (e) { writing = false; status('error'); }
      }
    };
  }
  var api = { boardStore: boardStore, serializeWrites: serializeWrites };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.SmartBoardStorage = api;
})(this);
