/* ES5 for the wall-mounted iPad. The current page and network caches stay per device. */
window.createDesk = function (ui) {
  'use strict';
  var T = window.SmartLang.text, english = window.SmartLang.code === 'en';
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
      ? T('Cihazı bağla')
      : conflict
        ? T('Sürümü seç')
        : error
          ? T('Eşitlemeyi dene')
          : busy || ui.meta.dirty
            ? T('Eşitleniyor')
            : T('Eşitlendi');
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
      ' ' + T('görev,') + ' ' +
      data.notes.length +
      ' ' + T('not,') + ' ' +
      Object.keys(data.events).length +
      ' ' + T('etkinlik günü')
    );
  }
  function invite() {
    if (!token) return;
    ui.show('invite', T('Yeni cihaz eşleştir'), '<div id="invite" role="status">' + T('QR kodu hazırlanıyor…') + '</div>');
    var box = el('invite');
    request('POST', 'invite', {}, function (code, data) {
      if (box !== el('invite')) return;
      if (code !== 200 || !/^data:image\/gif;base64,[a-zA-Z0-9+/=]+$/.test(data.image) || !/^\d{8}$/.test(data.code)) {
        box.textContent = T('Kod üretilemedi. Tekrar dene.');
        return;
      }
      var end = Date.now() + data.ttl * 1000;
      var renew = '<button class="room-edit" data-act="desk-qr">' + T('Kod yenile') + '</button>';
      box.innerHTML = '<img src="' + data.image + '" alt="' + T('QR kodu') + '">' +
        '<strong>' + data.code.slice(0, 4) + ' ' + data.code.slice(4) + '</strong>' +
        '<small>' + T('Tek kullanımlık kod') + ' · <span id="invite-time" aria-live="off"></span></small>' +
        '<p class="hint">' + T('Aynı ağdaki cihazın kamerasıyla tara. Bu kodu gören kişi ortak pano ve bağlı hesapların verilerine erişebilir.') + '</p>' + renew;
      function checkInvite() {
        if (el('invite') !== box || Date.now() >= end) return;
        request('GET', 'invite', null, function (status, current) {
          if (el('invite') !== box) return;
          if (status === 401 || (status === 200 && current.serial !== data.serial)) end = 0;
          else setTimeout(checkInvite, 5000);
        });
      }
      setTimeout(checkInvite, 5000);
      function countdown() {
        if (el('invite') !== box) return;
        var left = Math.ceil((end - Date.now()) / 1000);
        if (left <= 0) {
          box.innerHTML = '<p class="hint">' + T('Bu kod artık geçerli değil.') + '</p>' + renew;
          return;
        }
        el('invite-time').textContent = Math.floor(left / 60) + ':' + ('0' + left % 60).slice(-2);
        setTimeout(countdown, 1000);
      }
      countdown();
    });
  }
  function scan() {
    var match = /^#pair=(\d{8})$/.exec(window.location.hash);
    if (!match) return;
    try { window.history.replaceState(null, '', window.location.pathname + window.location.search); }
    catch (e) { window.location.hash = ''; }
    if (token || busy || ui.locked()) return;
    dialog();
    var field = el('desk-code');
    field.value = match[1];
    field.form.querySelector('.hint').textContent = T('Bu cihazı bağlamak için onayla.');
    field.form.querySelector('button').focus();
  }
  window.addEventListener('hashchange', scan);
  function dialog() {
    var html = error ? '<p class="hint" role="alert">' + esc(error) + '</p>' : '';
    if (!token) {
      html +=
        '<form><p class="hint">' + T('Ubuntu’da') + ' <code>cd ~/smartdesk &amp;&amp; node desk.cjs pair</code> ' + T('çalıştır. Tek kullanımlık kodu 10 dakika içinde gir.') + '</p>' +
        '<input id="desk-code" class="field" type="tel" aria-label="' + T('Cihaz kodu') + '" placeholder="' + T('8 haneli kod') + '" required pattern="[0-9]{8}" maxlength="8" autocomplete="off">' +
        '<p class="hint">' + T('İlk cihaz bu panoyu sunucuya kaydeder. Yalnızca güvendiğin ev ağında eşleştir. Yerel bağlantı HTTP kullanır.') + '</p>' +
        '<div class="actions"><button class="primary" type="submit">' + T('Cihazı bağla') + '</button></div></form>';
    } else if (conflict) {
      html +=
        '<p class="hint">' + T('İki farklı pano var. Diğer cihazlarla hangi kopyayı paylaşmak istiyorsun?') + '</p>' +
        '<button class="version" data-act="desk-server">' + T('Sunucudaki panoyu al') + '<small>' +
        summary(conflict.data) +
        ' · ' +
        ui.time(conflict.updated) +
        '</small></button>' +
        '<button class="version" data-act="desk-local">' + T('Bu cihazın panosunu gönder') + '<small>' +
        summary(ui.snapshot()) +
        '</small></button>' +
        '<p class="hint">' + T('Seçmediğin sürüm yedeklenir. Listeler birleştirilmez.') + '</p>';
    } else {
      html +=
        '<p class="hint">' +
        (last ? T('Son kayıt ·') + ' ' + ui.time(last) : T('Sunucuya bağlanılıyor…')) +
        '</p><p class="hint">' + T('Notlar, görevler, takvim, ölçümler, sayaçlar ve pano düzeni bağlı cihazlarda eşitlenir. Ubuntu son 20 değişikliği ve 30 günlük kopyayı saklar.') + '</p>' +
        '<div class="actions"><button data-act="desk-retry" class="primary">' + T('Şimdi eşitle') + '</button></div>';
    }
    if (token && !conflict && !/^127\.|^localhost$/.test(location.hostname))
      html += '<button class="version invite-open" data-act="desk-qr">' + svg('plus', 20) +
        T('QR koduyla cihaz ekle') + '</button>';
    if (token)
      html +=
        '<button class="new-task" data-act="desk-unpair">' + T('Bağlantıyı kes ve yerel kayıtları koru') + '</button>';
    ui.show('sync', T('Pano eşitleme'), html, token ? null : 'desk-code');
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
    feeds.room = feeds.todoist = feeds.gcal = null;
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
    if (!token || busy || conflict || !ui.current() || (ui.locked() && !ui.inSync() && !ui.meta.dirty)) return;
    busy = true;
    status();
    var rev = ui.meta.revision, session = token;
    // The user can keep editing while this write is in flight. Retain the exact
    // request snapshot, including copies of all nested arrays.
    var sent = ui.meta.dirty && typeof rev === 'number' ? JSON.parse(JSON.stringify(ui.snapshot())) : null;
    request(sent ? 'PUT' : 'GET', 'board', sent ? { revision: rev, data: sent } : null, function (code, doc) {
      busy = false;
      if (session !== token || !ui.unchanged()) return status();
      error = '';
      if (code === 401) {
        forget();
        error = T('Cihazın yetkisi kaldırıldı. Yeni kodla bağlan.');
      } else if (code === 409 && doc.data) {
        if (JSON.stringify(doc.data) === JSON.stringify(ui.snapshot())) {
          ui.meta.revision = doc.revision;
          ui.meta.dirty = false;
          last = doc.updated;
          ui.persist();
        } else conflict = doc;
      } else if (code !== 200 || typeof doc.revision !== 'number') {
        error =
          code === 413 ? T('Pano 1 MB sınırını aştı.') : T('Eşitlenemedi. Cihazdaki değişiklikler korunuyor.');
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
          // A newly paired device should choose a copy before editing either board.
          if (typeof rev !== 'number' && !ui.locked()) dialog();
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
        error = result === 401 ? T('Kod geçersiz veya süresi doldu.') : T('Sunucuya ulaşılamadı.');
        return update();
      }
      try {
        localStorage.setItem(deviceKey, data.token);
      } catch (e) {
        error = T('Tarayıcı cihaz anahtarını saklayamadı.');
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
    if (name === 'desk-qr') return invite();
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
        } else error = T('Bağlantı kesilemedi. Sunucuya erişince tekrar dene.');
        update();
      });
    }
    if (!conflict) return;
    if (name === 'desk-server') {
      try {
        localStorage.setItem('smartdesk.before-sync', JSON.stringify(ui.snapshot()));
      } catch (e) {
        error = T('Yerel yedek kaydedilemedi.');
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
      if (code === 401 && key !== 'markets') {
        forget();
        error = T('Cihazın yetkisi kaldırıldı. Yeni kodla bağlan.');
        return update();
      }
      if (code === 200) {
        feeds[key] = data;
        if (key === 'markets') {
          try {
            localStorage.setItem('smartdesk.markets', JSON.stringify(data));
          } catch (e) {}
        }
      } else {
        // A failed private fetch may be the first poll after an account switch.
        feeds[key] = key === 'todoist' ? {} : feeds[key] || {};
        feeds[key].stale = true;
      }
      ui.refresh(card);
    });
  }
  function poll() {
    if (document.hidden) return;
    ['markets', 'todoist', 'room', 'gcal'].forEach(function (key) {
      fetchFeed(key, false);
    });
  }
  function lira(n, digits) {
    if (english) return n.toFixed(digits).replace(/\B(?=(\d{3})+\.)/g, ',');
    var split = n.toFixed(digits).split('.');
    return split[0].replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ',' + split[1];
  }
  function feedCard(id) {
    var market = id === 'markets',
      feed = feeds[id];
    var head = ui.heading(
      id,
      market ? T('Döviz ve altın') : id === 'gcal' ? T('Google Takvim') : 'Todoist',
      ui.button('feed', 'reset', T('Yenile'), id)
    );
    if (!market && !token)
      return (
        head + '<div class="empty"><button class="room-edit" data-act="sync">' + T('Cihazı bağla') + '</button></div>'
      );
    if (id === 'gcal' && feed && feed.setup)
      return head + '<div class="empty setup-note">' + T('Sunucuda takvimi bağla') +
        '<code>cd ~/smartdesk &amp;&amp; ./bagla calendar</code></div>';
    if (feed && feed.setup)
      return (
        head +
        '<div class="empty setup-note">' + T('Ubuntu’da Todoist’i bağla') + '<code>cd ~/smartdesk &amp;&amp; ./bagla todoist</code></div>'
      );
    if (!feed || !feed.rows)
      return (
        head + '<div class="empty">' + (feed ? T('Veri alınamadı. Yeniden dene.') : T('Yükleniyor…')) + '</div>'
      );
    var body = '<div class="list feed-body">';
    if (id === 'gcal') {
      var lastDay = '', count = 0;
      feed.rows.forEach(function (item) {
        if (Math.max(item.start + 1, item.end) <= ui.now()) return;
        var date = new Date(Math.max(item.start, ui.now()) + 10800000).toISOString().slice(0, 10);
        var label = date === ui.today() ? T('Bugün') : date === ui.today(1) ? T('Yarın') :
          date.slice(5).split('-').reverse().join('.');
        if (lastDay !== date) body += '<h3>' + label + '</h3>';
        lastDay = date;
        var time = item.allDay ? T('Tüm gün') : item.start <= ui.now() ? T('Şimdi') : ui.time(item.start).slice(-5);
        body += '<div class="agenda-line"><time>' + time + '</time><span>' +
          esc(item.title || T('Başlıksız etkinlik')) + '</span></div>';
        count++;
      });
      if (feed.partial) body += '<div class="empty">' + T('Tekrar sınırına ulaşıldı. Bazı etkinlikler gösterilemiyor.') + '</div>';
      else if (!count) body += '<div class="empty">' + T('Yaklaşan etkinlik yok.') + '</div>';
    } else if (market) {
      body +=
        '<table class="quotes"><thead><tr><th>TL</th><th>' + T('Alış') + '</th><th>' + T('Satış') + '</th><th>' + T('Değişim') + '</th></tr></thead><tbody>';
      feed.rows.forEach(function (row) {
        var metal = row.code === 'GRA',
          precision = metal ? 2 : 4;
        body +=
          '<tr><th>' +
          (metal ? T('Gram') : esc(row.code)) +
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
          (overdue ? esc(t.date.slice(5).split('-').reverse().join('.')) : T('Bugün')) +
          '</small>' +
          svg('external', 14) +
          '</a>';
      });
      if (!feed.rows.length) body += '<div class="empty">' + T('Bugün için bekleyen görev yok.') + '</div>';
    }
    return (
      head +
      body +
      '</div><div class="source feed-time">' +
      (market ? 'Trunçgil' : id === 'gcal' ? T('Önümüzdeki 7 gün') : feed.more ? T('İlk 100 görev') : T('Bugün ve gecikenler')) +
      ' · ' +
      (feed.stale || ui.now() - feed.time > (market ? 1800000 : id === 'gcal' ? 600000 : 180000) ? T('Son kayıt') + ' ' : '') +
      ui.time(feed.time) +
      '</div>'
    );
  }
  function room(manual) {
    var reading = feeds.room && feeds.room.reading;
    var auto = reading && (!manual || reading.time > manual.time);
    var r = auto ? reading : manual;
    var text = auto ? (ui.now() - r.time > 900000 ? T('Xiaomi · Son kayıt') : 'Xiaomi') : T('Elle girildi');
    function number(n) {
      return String(Math.round(n * 10) / 10).replace('.', english ? '.' : ',');
    }
    var temp = r && r.temperature;
    var humidity = r && (r.value == null ? r.humidity : r.value);
    var ticks = '';
    for (var i = 0; i <= 20; i++)
      ticks += '<path d="M100 17v5" transform="rotate(' + (i * 9 - 90) + ' 100 97)"/>';
    var marker = temp == null ? '' : '<circle cx="100" cy="9" r="4" fill="currentColor" ' +
      'transform="rotate(' + (Math.max(0, Math.min(40, temp)) * 4.5 - 90) + ' 100 97)"/>';
    var status = r ? text + ' · ' + ui.time(r.time) :
      token ? T('Xiaomi ölçümü bekleniyor') : T('Henüz ölçüm yok');
    return ui.heading('humidity', T('Oda iklimi'), ui.button('room', 'plus', T('Ölçüm gir'), 0)) +
      '<div class="room-body"><div class="room-gauge">' +
      '<svg viewBox="0 0 200 103" fill="none" stroke="currentColor" aria-hidden="true">' +
      '<path d="M12 97a88 88 0 0 1 176 0"/><g opacity=".6">' + ticks + '</g>' + marker + '</svg>' +
      '<strong aria-label="' + T('Sıcaklık') + '">' + (temp == null ? '—' : number(temp) + '°') +
      '</strong></div>' + (humidity == null ? '' : '<span>' + T('Nem') + ' ' +
        (english ? number(humidity) + '%' : '%' + number(humidity)) + '</span>') +
      '<span class="source">' + status + '</span>' +
      '<button class="room-edit" data-act="room">' + T('Ölçüm gir') + '</button></div>';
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
    paired: function () { return !!token; },
    canAdopt: function () { return !busy && !conflict; },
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
    start: function () { scan(); sync(); },
    rendered: function () {
      var tabs = el('pages').children;
      for (var i = 0; i < tabs.length; i++) tabs[i].setAttribute('aria-pressed', String(page === i));
      status();
      poll();
    }
  };
};
