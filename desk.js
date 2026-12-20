/* ES5 for the wall-mounted iPad. The current page and network caches stay per device. */
window.createDesk = function (ui) {
  'use strict';
  var el = ui.el,
    esc = ui.escape,
    svg = ui.svg;
  var deviceKey = 'smartdesk.device',
    token = '',
    busy = false,
    conflict = null;
  var error = '',
    timer,
    last = 0,
    feeds = {},
    schedule = {};
  var page = 0,
    swipe;
  try {
    token = localStorage.getItem(deviceKey) || '';
    page = Number(localStorage.getItem('smartdesk.page')) || 0;
    if (page !== 1 && page !== 2) page = 0;
    feeds.markets = JSON.parse(localStorage.getItem('smartdesk.markets'));
  } catch (e) {}
  function request(method, path, data, done) {
    var xhr = new XMLHttpRequest();
    xhr.open(method, '/api/' + path, true);
    xhr.timeout = 12000;
    xhr.setRequestHeader('X-SmartDesk', 'board');
    if (token && path !== 'markets') xhr.setRequestHeader('X-Device', token);
    if (data) xhr.setRequestHeader('Content-Type', 'application/json');
    xhr.onloadend = function () {
      var result;
      try {
        result = JSON.parse(xhr.responseText);
      } catch (e) {}
      done(xhr.status, result || {});
    };
    xhr.send(data ? JSON.stringify(data) : null);
  }
  function select(index) {
    if (index < 0 || index > 2 || ui.locked()) return;
    page = index;
    try {
      localStorage.setItem('smartdesk.page', String(page));
    } catch (e) {}
    ui.render();
    window.scrollTo(0, 0);
  }
  var board = el('board');
  board.addEventListener(
    'touchstart',
    function (e) {
      swipe = null;
      if (e.touches.length !== 1 || ui.locked() || document.body.classList.contains('station')) return;
      for (var n = e.target; n && n !== board; n = n.parentNode) {
        if (n.id === 'card-news' || n.tagName === 'A' || n.tagName === 'INPUT') return;
      }
      swipe = e.touches[0];
    },
    false
  );
  board.addEventListener(
    'touchmove',
    function (e) {
      if (!swipe) return;
      if (e.touches.length !== 1 || document.body.classList.contains('dragging')) {
        swipe = null;
        return;
      }
      var dx = Math.abs(e.touches[0].clientX - swipe.clientX);
      var dy = Math.abs(e.touches[0].clientY - swipe.clientY);
      if (dy > 12 && dy > dx) swipe = null;
      else if (dx > 15 && dx > dy * 1.5) e.preventDefault();
    },
    false
  );
  board.addEventListener('touchcancel', function () {
    swipe = null;
  });
  board.addEventListener(
    'touchend',
    function (e) {
      if (!swipe || e.defaultPrevented) return;
      var dx = e.changedTouches[0].clientX - swipe.clientX;
      var dy = e.changedTouches[0].clientY - swipe.clientY;
      swipe = null;
      if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.7) {
        e.preventDefault();
        select(page + (dx < 0 ? 1 : -1));
      }
    },
    false
  );
  function status() {
    var label = !token
      ? 'Cihazı bağla'
      : conflict
        ? 'Sürümü seç'
        : error
          ? 'Eşitlemeyi dene'
          : busy || ui.meta.dirty
            ? 'Eşitleniyor'
            : 'Eşitlendi';
    var node = el('sync');
    node.title = label;
    node.setAttribute('aria-label', label);
    node.setAttribute('data-warning', !!(error || conflict));
    node.innerHTML =
      svg(!token ? 'cloud' : conflict || error ? 'alert' : busy || ui.meta.dirty ? 'reload' : 'saved', 20) +
      '<span>' +
      label +
      '</span>';
  }
  function summary(data) {
    return (
      data.tasks.length +
      ' görev, ' +
      data.notes.length +
      ' not, ' +
      Object.keys(data.events).length +
      ' etkinlik günü'
    );
  }
  function dialog() {
    var html = error ? '<p class="hint" role="alert">' + esc(error) + '</p>' : '';
    if (!token) {
      html +=
        '<form><p class="hint">Ubuntu’da <code>cd ~/smartdesk &amp;&amp; node desk.cjs pair</code> çalıştır. Tek kullanımlık kodu 10 dakika içinde gir.</p>' +
        '<input id="desk-code" class="field" type="tel" aria-label="Cihaz kodu" placeholder="8 haneli kod" required pattern="[0-9]{8}" maxlength="8" autocomplete="off">' +
        '<p class="hint">İlk cihaz bu panoyu sunucuya kaydeder. Yalnızca güvendiğin ev ağında eşleştir. Yerel bağlantı HTTP kullanır.</p>' +
        '<div class="actions"><button class="primary" type="submit">Cihazı bağla</button></div></form>';
    } else if (conflict) {
      html +=
        '<p class="hint">İki farklı pano var. Diğer cihazlarla hangi kopyayı paylaşmak istiyorsun?</p>' +
        '<button class="version" data-act="desk-server">Sunucudaki panoyu al<small>' +
        summary(conflict.data) +
        ' · ' +
        ui.time(conflict.updated) +
        '</small></button>' +
        '<button class="version" data-act="desk-local">Bu cihazın panosunu gönder<small>' +
        summary(ui.snapshot()) +
        '</small></button>' +
        '<p class="hint">Seçmediğin sürüm yedeklenir. Listeler birleştirilmez.</p>';
    } else {
      html +=
        '<p class="hint">' +
        (last ? 'Son kayıt · ' + ui.time(last) : 'Sunucuya bağlanılıyor…') +
        '</p><p class="hint">Notlar, görevler, takvim, ölçümler, sayaçlar ve pano düzeni bağlı cihazlarda eşitlenir. Ubuntu son 20 değişikliği ve 30 günlük kopyayı saklar.</p>' +
        '<div class="actions"><button data-act="desk-retry" class="primary">Şimdi eşitle</button></div>';
    }
    if (token)
      html +=
        '<button class="new-task" data-act="desk-unpair">Bağlantıyı kes ve yerel kayıtları koru</button>';
    ui.show('sync', 'Pano eşitleme', html, token ? null : 'desk-code');
  }
  function update() {
    status();
    if (ui.inSync()) dialog();
  }
  function forget() {
    token = '';
    conflict = null;
    last = 0;
    try {
      localStorage.removeItem(deviceKey);
    } catch (e) {}
    delete ui.meta.revision;
    ui.meta.dirty = false;
    ui.persist();
    feeds.room = feeds.todoist = null;
    schedule = {};
    ui.render();
  }
  function load(doc) {
    ui.meta.revision = doc.revision;
    ui.meta.dirty = false;
    last = doc.updated;
    conflict = null;
    ui.replace(doc.data);
  }
  function soon() {
    if (!token) return;
    clearTimeout(timer);
    timer = setTimeout(sync, 350);
    status();
  }
  function sync() {
    if (!token || busy || conflict || (ui.locked() && !ui.inSync() && !ui.meta.dirty)) return;
    busy = true;
    status();
    var rev = ui.meta.revision;
    // The user can keep editing while this write is in flight. Retain the exact
    // request snapshot, including copies of all nested arrays.
    var sent = ui.meta.dirty && typeof rev === 'number' ? JSON.parse(JSON.stringify(ui.snapshot())) : null;
    request(sent ? 'PUT' : 'GET', 'board', sent ? { revision: rev, data: sent } : null, function (code, doc) {
      busy = false;
      error = '';
      if (code === 401) {
        forget();
        error = 'Cihazın yetkisi kaldırıldı. Yeni kodla bağlan.';
      } else if (code === 409 && doc.data) {
        if (JSON.stringify(doc.data) === JSON.stringify(ui.snapshot())) {
          ui.meta.revision = doc.revision;
          ui.meta.dirty = false;
          last = doc.updated;
          ui.persist();
        } else conflict = doc;
      } else if (code !== 200 || typeof doc.revision !== 'number') {
        error =
          code === 413 ? 'Pano 1 MB sınırını aştı.' : 'Eşitlenemedi. Cihazdaki değişiklikler korunuyor.';
      } else if (sent) {
        ui.meta.revision = doc.revision;
        ui.meta.dirty = JSON.stringify(sent) !== JSON.stringify(ui.snapshot());
        last = doc.updated;
        ui.persist();
        if (ui.meta.dirty) soon();
      } else if (!doc.data) {
        ui.meta.revision = 0;
        ui.meta.dirty = true;
        ui.persist();
        soon();
      } else if (doc.revision !== rev) {
        if (ui.locked() && !ui.inSync()) return status();
        if (
          (typeof rev !== 'number' || ui.meta.dirty) &&
          JSON.stringify(doc.data) !== JSON.stringify(ui.snapshot())
        ) {
          conflict = doc;
        } else load(doc);
      } else {
        last = doc.updated;
        if (ui.meta.dirty) soon();
      }
      update();
    });
  }
  function connect() {
    if (busy || token) return;
    busy = true;
    var code = el('desk-code').value.trim();
    request('POST', 'pair', { code: code }, function (result, data) {
      busy = false;
      if (result !== 200 || !data.token) {
        error = result === 401 ? 'Kod geçersiz veya süresi doldu.' : 'Sunucuya ulaşılamadı.';
        return update();
      }
      try {
        localStorage.setItem(deviceKey, data.token);
      } catch (e) {
        error = 'Tarayıcı cihaz anahtarını saklayamadı.';
        return update();
      }
      token = data.token;
      delete ui.meta.revision;
      error = '';
      if (ui.inSync()) ui.close();
      schedule = {};
      ui.render();
      sync();
    });
  }
  function action(name, value) {
    if (name === 'page') return select(Number(value));
    if (name === 'sync') return dialog();
    if (name === 'feed') return fetchFeed(value, true);
    if (name === 'desk-retry') {
      ui.close();
      return sync();
    }
    if (name === 'desk-unpair' && !busy) {
      busy = true;
      request('POST', 'unpair', {}, function (code) {
        busy = false;
        if (code === 200 || code === 401) {
          ui.close();
          error = '';
          forget();
        } else error = 'Bağlantı kesilemedi. Sunucuya erişince tekrar dene.';
        update();
      });
    }
    if (!conflict) return;
    if (name === 'desk-server') {
      try {
        localStorage.setItem('smartdesk.before-sync', JSON.stringify(ui.snapshot()));
      } catch (e) {
        error = 'Yerel yedek kaydedilemedi.';
        return update();
      }
      ui.close();
      load(conflict);
      status();
    }
    if (name === 'desk-local') {
      ui.meta.revision = conflict.revision;
      ui.meta.dirty = true;
      conflict = null;
      ui.persist();
      ui.close();
      sync();
    }
  }
  function fetchFeed(key, force) {
    var card = key === 'room' ? 'humidity' : key;
    if (
      !el('card-' + card) ||
      (!token && key !== 'markets') ||
      schedule[key] === Infinity ||
      (!force && schedule[key] > Date.now())
    )
      return;
    var session = token;
    schedule[key] = Infinity;
    request('GET', key, null, function (code, data) {
      if (key !== 'markets' && session !== token) return;
      schedule[key] = Date.now() + (key === 'markets' && code === 200 ? 300000 : 60000);
      if (code === 200) {
        feeds[key] = data;
        if (key === 'markets') {
          try {
            localStorage.setItem('smartdesk.markets', JSON.stringify(data));
          } catch (e) {}
        }
      } else {
        feeds[key] = feeds[key] || {};
        feeds[key].stale = true;
      }
      ui.refresh(card);
    });
  }
  function poll() {
    if (document.hidden) return;
    ['markets', 'todoist', 'room'].forEach(function (key) {
      fetchFeed(key, false);
    });
  }
  function lira(n, digits) {
    var split = n.toFixed(digits).split('.');
    return split[0].replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ',' + split[1];
  }
  function feedCard(id) {
    var market = id === 'markets',
      feed = feeds[id];
    var head = ui.heading(
      id,
      market ? 'Döviz ve altın' : 'Todoist',
      ui.button('feed', 'reset', 'Yenile', id)
    );
    if (!market && !token)
      return (
        head + '<div class="empty"><button class="room-edit" data-act="sync">Cihazı bağla</button></div>'
      );
    if (feed && feed.setup)
      return (
        head +
        '<div class="empty setup-note">Ubuntu’da Todoist’i bağla<code>cd ~/smartdesk &amp;&amp; ./bagla todoist</code></div>'
      );
    if (!feed || !feed.rows)
      return (
        head + '<div class="empty">' + (feed ? 'Veri alınamadı. Yeniden dene.' : 'Yükleniyor…') + '</div>'
      );
    var body = '<div class="list feed-body">';
    if (market) {
      body +=
        '<table class="quotes"><thead><tr><th>TL</th><th>Alış</th><th>Satış</th><th>Değişim</th></tr></thead><tbody>';
      feed.rows.forEach(function (row) {
        var metal = row.code === 'GRA',
          precision = metal ? 2 : 4;
        body +=
          '<tr><th>' +
          (metal ? 'Gram' : esc(row.code)) +
          '</th><td>' +
          lira(row.buy, precision) +
          '</td><td>' +
          lira(row.sell, precision) +
          '</td><td class="' +
          (row.change > 0 ? 'gain' : row.change < 0 ? 'loss' : '') +
          '">' +
          (row.change > 0 ? '+' : '') +
          lira(row.change, 2) +
          '%</td></tr>';
      });
      body += '</tbody></table>';
    } else {
      feed.rows.forEach(function (t) {
        var overdue = t.date && t.date < ui.today();
        body +=
          '<a class="todo-line" href="https://app.todoist.com/app/task/' +
          encodeURIComponent(t.id) +
          '" target="_blank" rel="noopener noreferrer">' +
          '<i class="prio-' +
          Number(t.priority) +
          '"></i><span>' +
          esc(t.text) +
          '</span><small class="' +
          (overdue ? 'loss' : '') +
          '">' +
          (overdue ? esc(t.date.slice(5).split('-').reverse().join('.')) : 'Bugün') +
          '</small>' +
          svg('external', 14) +
          '</a>';
      });
      if (!feed.rows.length) body += '<div class="empty">Bugün için bekleyen görev yok.</div>';
    }
    return (
      head +
      body +
      '</div><div class="source feed-time">' +
      (market ? 'Trunçgil' : feed.more ? 'İlk 100 görev' : 'Bugün ve gecikenler') +
      ' · ' +
      (feed.stale || ui.now() - feed.time > (market ? 1800000 : 180000) ? 'Son kayıt ' : '') +
      ui.time(feed.time) +
      '</div>'
    );
  }
  function room(manual) {
    var reading = feeds.room && feeds.room.reading;
    var auto = reading && (!manual || reading.time > manual.time);
    var r = auto ? reading : manual;
    var text = auto ? (ui.now() - r.time > 900000 ? 'Xiaomi · Son kayıt' : 'Xiaomi') : 'Elle girildi';
    function number(n) {
      return String(Math.round(n * 10) / 10).replace('.', ',');
    }
    return (
      ui.heading('humidity', 'Oda iklimi', ui.button('room', 'plus', 'Ölçüm gir', 0)) +
      '<div class="room-body">' +
      (r
        ? '<div class="readings"><div><strong>' +
          (r.temperature == null ? '—' : number(r.temperature) + '°') +
          '</strong><small>Sıcaklık</small></div>' +
          '<div><strong>%' +
          number(r.value == null ? r.humidity : r.value) +
          '</strong><small>Nem</small></div></div>' +
          '<span>' +
          text +
          ' · ' +
          ui.time(r.time) +
          '</span>'
        : svg('humidity', 36) +
          '<span>' +
          (token ? 'Xiaomi ölçümü bekleniyor' : 'Henüz ölçüm yok') +
          '</span>') +
      '<button class="room-edit" data-act="room">Ölçüm gir</button></div>'
    );
  }
  setInterval(function () {
    if (!document.hidden) {
      sync();
      poll();
    }
  }, 15000);
  window.addEventListener('online', function () {
    sync();
    poll();
  });
  document.addEventListener('visibilitychange', function () {
    if (!document.hidden) {
      sync();
      poll();
    }
  });
  return {
    index: function () {
      return page;
    },
    action: action,
    connect: connect,
    changed: function () {
      if (token) {
        ui.meta.dirty = true;
        soon();
      }
    },
    card: feedCard,
    room: room,
    start: sync,
    rendered: function () {
      var tabs = el('pages').children;
      for (var i = 0; i < tabs.length; i++) tabs[i].setAttribute('aria-pressed', String(page === i));
      status();
      poll();
    }
  };
};
