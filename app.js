/* Keep the browser code ES5-compatible for older iPads. */
(function () {
  'use strict';
  var T = window.SmartLang.text, english = window.SmartLang.code === 'en';
  var months = T('Ocak Şubat Mart Nisan Mayıs Haziran Temmuz Ağustos Eylül Ekim Kasım Aralık').split(' ');
  var days = T('Pazar Pazartesi Salı Çarşamba Perşembe Cuma Cumartesi').split(' ');
  var colors = ['#ffc27b', '#bba7ff', '#7fe0cd', '#ff90ab', '#85c2ff'];
  var colorNames = [T('Turuncu'), T('Mor'), T('Yeşil'), T('Pembe'), T('Mavi')];
  var names = {
    clock: T('Saat'),
    calendar: T('Takvim'),
    gcal: T('Google Takvim'),
    tasks: T('Yapılacaklar'),
    notes: T('Notlarım'),
    prayer: T('Namaz vakitleri'),
    weather: T('Hava durumu'),
    humidity: T('Oda iklimi'),
    markets: T('Döviz ve altın'),
    todoist: 'Todoist',
    news: T('Haberler'),
    focus: T('Odak sayacı'),
    watch: T('Kronometre')
  };
  var icons = {
    gcal: 'M3 5h18v16H3zM7 3v4m10-4v4M3 10h18M8 15l3 3 5-5',
    markets: 'M3 3v18h18M6 15l5-6 4 3 6-8m-6 0h6v6',
    todoist: 'M3 5l4 2 9-5M3 11l4 2 13-7M3 17l4 2 13-7',
    alert: 'M12 3L1 21h22zM12 9v5m0 3v.2',
    cloud: 'M6 18a4.5 4.5 0 0 1 0-9 6 6 0 0 1 12-1 5 5 0 0 1 0 10M12 11v10m-5-5h10',
    grip: 'M8 5h.1M16 5h.1M8 12h.1M16 12h.1M8 19h.1M16 19h.1',
    news: 'M5 5h16v13a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8h2m2-3v13a2 2 0 0 1-2 2M10 9h4v4h-4zM17 9h1m-1 4h1m-8 3.5h8',
    external: 'M14 4h6v6m0-6L10 14M10 5H5a1 1 0 0 0-1 1v13a1 1 0 0 0 1 1h13a1 1 0 0 0 1-1v-5',
    share: 'M8 4l4-3 4 3m-4-3v13M7 9H4v12h16V9h-3',
    download: 'M5 17a4 4 0 0 1 1-8 6.2 6.2 0 0 1 12-1 4.6 4.6 0 0 1 1 9M12 11v10m-4-4 4 4 4-4',
    saved: 'M6 18a4.5 4.5 0 0 1 0-9 6 6 0 0 1 12-1 5 5 0 0 1 0 10M8 15l3 3 5-6',
    music:
      'M9 18V5l12-3v13M9 18a3.5 2.7 0 1 1-7 0 3.5 2.7 0 1 1 7 0m12-3a3.5 2.7 0 1 1-7 0 3.5 2.7 0 1 1 7 0M9 9l12-3',
    previous: 'M5 5v14M19 5L8 12l11 7z',
    next: 'M19 5v14M5 5l11 7-11 7z',
    transport: 'M3 5v14l10-7zM16 5v14M21 5v14',
    humidity: 'M12 2C10 6 5 10 5 15a7 7 0 0 0 14 0c0-5-5-9-7-13zM9 15q0 3 3 3',
    weather: 'M6 19a4 4 0 1 1 1-8 6 6 0 0 1 11-2 5 5 0 0 1 0 10z',
    prayer: 'M21 14A9.5 9.5 0 0 1 10 3a9.4 9.4 0 1 0 11 11zM17 2v6m-3-3h6',
    pin: 'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
    plus: 'M5 12h14M12 5v14',
    minus: 'M5 12h14',
    x: 'M6 6l12 12M18 6L6 18',
    sliders:
      'M3 7h3m4 0h11M3 17h11m4 0h3M10 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0m8 10a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
    expand:
      'M9 4H5a1 1 0 0 0-1 1v4m11-5h4a1 1 0 0 1 1 1v4M4 15v4a1 1 0 0 0 1 1h4m6 0h4a1 1 0 0 0 1-1v-4',
    shrink: 'M3 9h6V3m12 6h-6V3M3 15h6v6m12-6h-6v6',
    clock: 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v5l4 2',
    calendar:
      'M6 5h12a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V8a3 3 0 0 1 3-3zM7.5 3v4m9-4v4M3 10.5h18',
    tasks: 'M9 4H6a3 3 0 0 0-3 3v11a3 3 0 0 0 3 3h11a3 3 0 0 0 3-3v-7M8 11l4 4L21 4',
    notes:
      'M14 21H6a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3h12a3 3 0 0 1 3 3v8l-7 7zm0 0v-5a2 2 0 0 1 2-2h5M7.5 8h9M7.5 12h4',
    focus: 'M20 14a8 8 0 1 1-16 0 8 8 0 1 1 16 0M10 2h4m-2 4V2m0 12 3-3m3-3 2-2',
    watch: 'M20 14a8 8 0 1 1-16 0 8 8 0 1 1 16 0M10 2h4m-2 4V2m0 8v4',
    left: 'M15 6l-6 6 6 6',
    right: 'M9 6l6 6-6 6',
    up: 'M6 15l6-6 6 6',
    down: 'M6 9l6 6 6-6',
    check: 'M5 12l5 5L19 7',
    reset: 'M3 4v6h6M3.5 10a9 9 0 1 1 1 7',
    reload: 'M21 4v6h-6M3 20v-6h6M20.5 10a9 9 0 0 0-16-3M3.5 14a9 9 0 0 0 16 3',
    play: 'M7 4v16l13-8z',
    pause: 'M8 5v14m8-14v14',
    trash: 'M3 6h18M9 3h6m4 3-1 13a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6m5 4v7m4-7v7'
  };
  function el(id) {
    return document.getElementById(id);
  }
  function svg(name, size) {
    size = size || 22;
    return (
      '<svg aria-hidden="true" width="' +
      size +
      '" height="' +
      size +
      '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' +
      (name === 'check' ? 2.7 : 1.85) +
      '" stroke-linecap="round" stroke-linejoin="round"><path d="' +
      icons[name] +
      '"/></svg>'
    );
  }
  function button(action, icon, label, value, disabled) {
    return (
      '<button class="icon" data-act="' +
      action +
      '" data-val="' +
      value +
      '" title="' +
      label +
      '" aria-label="' +
      label +
      '"' +
      (disabled ? ' disabled' : '') +
      '>' +
      svg(icon, 20) +
      '</button>'
    );
  }
  function escapeText(text) {
    return text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }
  function pad(n) {
    return (n < 10 ? '0' : '') + n;
  }
  function timestamp() {
    return Date.now() + (state.clockOffset || 0);
  }
  // Use UTC fields on this shifted date so old iOS time zone rules cannot apply twice.
  function turkeyDate(ts) {
    return new Date(ts + 3 * 3600000);
  }
  function trDate(offset) {
    return key(turkeyDate(timestamp() + (offset || 0) * 86400000));
  }
  function clockTime(d) {
    return pad(d.getUTCHours()) + ':' + pad(d.getUTCMinutes());
  }
  // A manual change to the iPad clock also changes Date.now(). Keep the last
  // correction offline and use a fresh HTTP Date whenever the server is reachable.
  function syncClock() {
    if (window.location.protocol === 'file:' || clockBusy) return;
    var xhr = new XMLHttpRequest();
    var start = Date.now();
    clockBusy = true;
    xhr.open('HEAD', '/?clock=' + Math.random(), true);
    xhr.timeout = 5000;
    xhr.onloadend = function () {
      clockBusy = false;
      if (xhr.status !== 200) return;
      if (xhr.getResponseHeader('X-SmartDesk-Media') === 'off') {
        var music = document.querySelector('[data-act="music"]');
        if (!music.hidden) { music.hidden = true; sizeBoard(); }
      }
      var server = Date.parse(xhr.getResponseHeader('Date'));
      var end = Date.now();
      if (!isFinite(server) || end < start || end - start > 5000) return;
      // HTTP Date has one-second resolution. Ignore small rounding differences.
      var offset = Math.round((server + 500 - (start + end) / 2) / 1000) * 1000;
      if (typeof state.clockOffset === 'number' && Math.abs(offset - state.clockOffset) <= 2000) return;
      state.clockOffset = offset;
      save();
      if (weatherFailed) refreshWeatherAt = 0;
      tick();
    };
    xhr.send();
  }
  function key(d) {
    return d.getUTCFullYear() + '-' + pad(d.getUTCMonth() + 1) + '-' + pad(d.getUTCDate());
  }
  function monthName(d) {
    return months[d.getUTCMonth()] + ' ' + d.getUTCFullYear();
  }
  function formatted(d) {
    if (english) return days[d.getUTCDay()] + ', ' + months[d.getUTCMonth()] + ' ' + d.getUTCDate() + ', ' + d.getUTCFullYear();
    return d.getUTCDate() + ' ' + monthName(d) + ', ' + days[d.getUTCDay()];
  }
  function monthStart(d, offset) {
    return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + offset, 1));
  }
  var store, desk, previousSnapshot, weatherCache = {};
  var state = {
    clock: true,
    seconds: false,
    pages: [['calendar','weather','humidity','tasks','focus','notes'],
      ['tasks','notes','focus','todoist'], ['prayer','humidity','markets']],
    tasks: [
      { text: 'Günü planla', done: true, sample: true },
      { text: 'Sunumu hazırla', done: false, sample: true },
      { text: 'E-postaları yanıtla', done: false, sample: true },
      { text: '30 dakika kitap oku', done: false, sample: true }
    ],
    notes: [
      { title: 'Proje fikirleri', body: 'Yeni tasarım için renk paleti seç', color: 0, sample: true },
      { title: 'Alışveriş listesi', body: 'Kahve, süt, yulaf, muz', color: 1, sample: true },
      { title: 'Okunacak kitaplar', body: 'Atomik Alışkanlıklar, Dune', color: 2, sample: true }
    ],
    events: {},
    focus: { elapsed: 0, start: 0, minutes: 25 },
    watch: { elapsed: 0, start: 0 }
  };
  function save() {
    if (desk) {
      var snapshot = JSON.stringify(sharedState());
      if (snapshot !== previousSnapshot) desk.changed();
      previousSnapshot = snapshot;
    }
    persist();
  }
  function storageStatus(status) {
    if (status !== 'error') el('tab-conflict').hidden = status !== 'conflict';
    el('warning').hidden = status !== 'error';
  }
  function persist() {
    if (store) store.save(JSON.stringify(state));
    else storageStatus('error');
  }
  function writeWeather() {
    try {
      localStorage.setItem('smartdesk.weather', JSON.stringify(weatherCache));
      return true;
    } catch (e) { el('warning').hidden = false; return false; }
  }
  try {
    store = window.SmartBoardStorage.boardStore(localStorage,
      window.SmartBoardStorage.serializeWrites(window.indexedDB), storageStatus);
    var stored = JSON.parse(store.read());
    if (stored && (Array.isArray(stored.pages) || Array.isArray(stored.cards))) state = stored;
    // Unpaired legacy timers originated on this device and used its raw clock.
    // Paired legacy boards carry no origin offset; retain their stored epoch.
    var paired = localStorage.getItem('smartdesk.device');
    ['focus', 'watch'].forEach(function (id) {
      var timer = state[id];
      if (!paired && timer && timer.start && !timer.corrected) {
        timer.start += state.clockOffset || 0;
        timer.corrected = true;
      }
    });
    var cachedWeather = localStorage.getItem('smartdesk.weather');
    weatherCache = cachedWeather ? JSON.parse(cachedWeather) : { weather: state.weather, solar: state.solar };
    if (cachedWeather || (!state.weather && !state.solar) || writeWeather()) {
      delete state.weather;
      delete state.solar;
    }
  } catch (e) {
    el('warning').hidden = false;
  }
  if (!state.fullWidth) state.fullWidth = {};
  var clockBusy = false,
    now = turkeyDate(timestamp()),
    viewed = monthStart(now, 0),
    selected,
    lastDate,
    lastTime;
  var editIndex, color, opener, currentDialog;
  // Migrate once. Hiding the card later must survive a page reload.
  if (!state.prayer) {
    state.prayer = { city: '539', district: '9545', name: 'Pendik' };
    if (!state.pages && state.cards.indexOf('prayer') === -1) state.cards.push('prayer');
  }
  var seed = window.prayerSeed || {
    cities: { 539: 'İstanbul' },
    istanbul: { 9545: 'Pendik' }
  };
  var prayerLabels = [T('İmsak'), T('Güneş'), T('Öğle'), T('İkindi'), T('Akşam'), T('Yatsı')];
  var prayerMinute,
    retryAt = 0,
    updating = false;
  var lastRoomDay = trDate();
  var skyMinute, lastSky;
  var weatherBusy = false,
    weatherFailed = false,
    refreshWeatherAt = 0;
  if (!state.pages && !state.climateAdded) {
    ['weather', 'humidity'].forEach(function (id) {
      if (state.cards.indexOf(id) === -1) state.cards.push(id);
    });
    state.climateAdded = true;
  }
  var news = window.createNews(svg, button, escapeText, measureTime, show, close);
  if (!state.pages) {
    var groups = [['calendar','weather','prayer','news'],['tasks','notes','focus','watch'],['humidity']];
    state.pages = groups.map(function (ids) {
      return state.cards.filter(function (id) { return ids.indexOf(id) >= 0; });
    });
    if (state.pages[1].indexOf('focus') === -1) state.pages[1].push('focus');
    state.pages[1].push('todoist');
    state.pages[2].push('markets');
    delete state.cards;
  }
  var fields = ['clock','seconds','pages','tasks','notes','events','focus','watch','fullWidth',
    'appearance','dynamicSky','prayer','room'];
  function sharedState() {
    var data = {};
    fields.forEach(function (k) { if (state[k] !== undefined) data[k] = state[k]; });
    data.prayer = {city:state.prayer.city, district:state.prayer.district, name:state.prayer.name};
    return data;
  }
  function replaceBoard(data) {
    var place = state.prayer;
    fields.forEach(function (k) { state[k] = data[k]; });
    if (place.district === state.prayer.district && place.days) state.prayer.days = place.days;
    previousSnapshot = JSON.stringify(sharedState());
    retryAt = 0;
    prayerMinute = skyMinute = undefined;
    persist();
    render();
  }
  state.sync = state.sync || {};
  previousSnapshot = JSON.stringify(sharedState());
  desk = window.createDesk({
    el:el, svg:svg, escape:escapeText, time:measureTime, now:timestamp, today:trDate,
    show:show, close:close, heading:heading, button:button, refresh:refresh, render:render,
    meta:state.sync, snapshot:sharedState, replace:replaceBoard, persist:persist,
    current:function () { return store && store.current(); },
    unchanged:function () { return store && store.unchanged(); },
    inSync:function () { return currentDialog === 'sync'; },
    locked:function () { return !!(currentDialog || drag); }
  });
  persist();
  window.addEventListener('storage', function (event) {
    if (!store || event.key !== 'smartdesk.v2' || store.unchanged()) return;
    // Keep an open editor's indices and text attached to the board it opened.
    if (currentDialog || drag || store.pending() || !desk.canAdopt() ||
        !el('tab-conflict').hidden || !el('warning').hidden || !event.newValue) {
      storageStatus('conflict');
      return;
    }
    try {
      var updated = JSON.parse(store.read()), meta = state.sync;
      Object.keys(meta).forEach(function (key) { delete meta[key]; });
      Object.keys(updated.sync || {}).forEach(function (key) { meta[key] = updated.sync[key]; });
      state = updated;
      state.sync = meta;
      previousSnapshot = JSON.stringify(sharedState());
      prayerMinute = skyMinute = undefined;
      retryAt = 0;
      render();
    } catch (e) { storageStatus('error'); }
  });
  window.addEventListener('beforeunload', function (event) {
    if (store && store.pending()) {
      event.preventDefault();
      event.returnValue = '';
    }
  });
  function pageCards() { return state.pages[desk.index()]; }
  // A partially cached station module must not block access to the classic board.
  var station = null;
  if (typeof window.createStandby === 'function' && el('station-clock') && el('station-expand')) {
    try {
      station = window.createStandby({
        el:el, names:names, formatted:formatted, tick:tick, render:render,
        locked:function () { return !!(currentDialog); }
      });
    } catch (e) { station = null; }
  }
  function inStation() { return !!station && station.active(); }
  var iconSpans = document.querySelectorAll('[data-icon]');
  for (var n = 0; n < iconSpans.length; n++) {
    iconSpans[n].innerHTML = svg(iconSpans[n].getAttribute('data-icon'), 21);
  }

  // Each full-width card starts a new row. Split a final group of four
  // into two pairs so a lone third-width box never trails a row of three.
  function cardRows(columns) {
    var rows = [], pending = [];
    function flush() {
      while (pending.length) {
        var count = columns === 3 && pending.length === 4 ? 2 : columns;
        rows.push(pending.splice(0, count));
      }
    }
    pageCards().forEach(function (id) {
      if (state.fullWidth[id]) {
        flush();
        rows.push([id]);
      } else pending.push(id);
    });
    flush();
    return rows;
  }

  function sizeBoard() {
    if (inStation()) return station.size();
    var columns = window.innerWidth > 880 ? 3 : window.innerWidth > 610 ? 2 : 1;
    var hero = el('hero'), digits = el('digits');
    hero.hidden = !state.clock;
    hero.style.minHeight = '';
    digits.style.fontSize = '';
    digits.className = state.seconds ? 'with-seconds' : '';
    cardRows(columns).forEach(function (row) {
      row.forEach(function (id) {
        el('card-' + id).setAttribute('data-columns', row.length);
      });
    });
    if (state.clock && pageCards().length <= 3) {
      // Measure the actual wrapped rows and toolbar, including full-width cards.
      var available = window.innerHeight - document.querySelector('header').offsetHeight
        - el('page-bar').offsetHeight - el('cards').offsetHeight;
      if (available > hero.offsetHeight) {
        var panels = state.seconds ? 3 : 2;
        var widthInEm = panels * 1.35 + (panels - 1) * 0.26;
        var size = Math.floor(Math.min(available * 0.66, hero.clientWidth * 0.85 / widthInEm));
        if (size > digits.offsetHeight) digits.style.fontSize = size + 'px';
        hero.style.minHeight = available + 'px';
      }
    }
    var month = el('month');
    if (month) {
      var daySize = Math.min(
        36,
        Math.floor(month.querySelector('.day').getBoundingClientRect().height),
        Math.floor(month.offsetWidth / 7)
      );
      var spans = month.querySelectorAll('.day span');
      for (var i = 0; i < spans.length; i++) {
        spans[i].style.width = spans[i].style.lineHeight = daySize + 'px';
      }
    }
  }
  function heading(id, title, controls) {
    return (
      '<div class="heading"><h2 class="title">' + svg(id, 23) + title + '</h2>' + controls + '</div>'
    );
  }
  function calendar() {
    var bedside = inStation();
    var title = bedside ? months[viewed.getUTCMonth()].replace(/i/g, english ? 'I' : 'İ').toUpperCase() : monthName(viewed);
    var out = heading(
      'calendar',
      '<button data-act="today" title="' + T('Bugüne dön') + '" aria-label="' + monthName(viewed) + T(', bugüne dön') + '">' + title + '</button>',
      '<div class="row-buttons">' +
        button('month', 'left', T('Önceki ay'), -1) +
        button('month', 'right', T('Sonraki ay'), 1) +
        '</div>'
    );
    var offset = (viewed.getUTCDay() + 6) % 7;
    var monthDays = (monthStart(viewed, 1) - viewed) / 86400000;
    var count = Math.ceil((offset + monthDays) / 7) * 7;
    out += '<div class="month" id="month"><div class="week days">';
    [T('Pzt'),T('Sal'),T('Çar'),T('Per'),T('Cum'),T('Cmt'),T('Paz')].forEach(function (day) {
      out += '<span>' + (bedside ? day.charAt(0) : day) + '</span>';
    });
    out += '</div>';
    for (var i = 0; i < count; i++) {
      var d = new Date(viewed.getTime() + (i - offset) * 86400000);
      var today = key(d) === key(now);
      var event = state.events[key(d)];
      if (i % 7 === 0) out += '<div class="week">';
      var cls =
        'day' +
        (today ? ' today' : '') +
        (event ? ' has-event' : '') +
        (d.getUTCMonth() !== viewed.getUTCMonth() ? ' other' : '');
      out +=
        '<button class="' +
        cls +
        '" data-act="day" data-val="' +
        d.getTime() +
        '" aria-label="' +
        formatted(d) +
        (event ? T(', etkinlik var') : '') +
        '"' +
        (today ? ' aria-current="date"' : '') +
        '><span>' +
        d.getUTCDate() +
        '</span></button>';
      if (i % 7 === 6) out += '</div>';
    }
    return out + '</div>';
  }
  function tasks() {
    var done = state.tasks.filter(function (t) {
      return t.done;
    }).length;
    var out = heading(
      'tasks',
      names.tasks,
      '<span class="count">' + done + ' / ' + state.tasks.length + '</span>'
    );
    out += '<div class="list task-list" id="tasks-list">';
    state.tasks.forEach(function (t, i) {
      out +=
        '<div class="task' +
        (t.done ? ' done' : '') +
        '"><button class="icon" role="checkbox" aria-checked="' +
        t.done +
        '" aria-label="' +
        escapeText(t.sample ? T(t.text) : t.text) +
        '" data-act="toggle" data-val="' +
        i +
        '"><span class="circle">' +
        (t.done ? svg('check', 15) : '') +
        '</span></button><button class="task-text" data-act="task" data-val="' +
        i +
        '">' +
        escapeText(t.sample ? T(t.text) : t.text) +
        '</button></div>';
    });
    if (!state.tasks.length) out += '<div class="empty">' + T('Henüz görev yok.') + '</div>';
    return (
      out +
      '</div><button class="new-task" data-act="task" data-val="-1">' +
      svg('plus', 21) +
      T('Görev ekle') + '</button>'
    );
  }
  function notes() {
    var out = heading('notes', names.notes, button('note', 'plus', T('Not ekle'), -1));
    out += '<div class="list notes-list" id="notes-list">';
    state.notes.forEach(function (note, i) {
      out +=
        '<button class="note" data-act="note" data-val="' +
        i +
        '"><span class="note-row"><span class="bar" style="background:' +
        colors[note.color] +
        '"></span><span class="note-text"><strong>' +
        escapeText(note.sample ? T(note.title) : note.title || note.body.split('\n')[0]) +
        '</strong><small>' +
        escapeText(note.sample ? T(note.body) : note.title ? note.body : note.body.split('\n').slice(1).join(' ')) +
        '</small></span></span></button>';
    });
    if (!state.notes.length)
      out +=
        '<button class="empty" style="width:100%" data-act="note" data-val="-1">' + T('İlk notunu ekle') + '</button>';
    return out + '</div>';
  }
  // Try the server first for legacy Safari, then the public feed directly.
  function requestData(path, direct, callback) {
    function get(url, fallback) {
      var xhr = new XMLHttpRequest();
      function fail() {
        if (fallback) get(direct, false);
        else callback(null);
      }
      xhr.open('GET', url, true);
      xhr.timeout = 8000;
      xhr.onerror = xhr.ontimeout = fail;
      xhr.onload = function () {
        if (xhr.status !== 200) return fail();
        var result;
        try {
          result = JSON.parse(xhr.responseText);
        } catch (e) {
          return fail();
        }
        callback(result);
      };
      xhr.send();
    }
    if (window.location.protocol === 'file:') get(direct, false);
    else get('/api/' + path, true);
  }
  function prayerRequest(path, callback) {
    requestData(path, 'https://ezanvakti.emushaf.net/' + path, callback);
  }
  function scheduleFor(id) {
    if (id === state.prayer.district && state.prayer.days) return state.prayer.days;
    return {};
  }
  function fetchTimes(id, done) {
    prayerRequest('vakitler/' + id, function (rows) {
      var dates = {};
      if (Array.isArray(rows))
        rows.forEach(function (r) {
          if (!r || !/^\d{2}\.\d{2}\.\d{4}$/.test(r.MiladiTarihKisa)) return;
          var times = [r.Imsak, r.Gunes, r.Ogle, r.Ikindi, r.Aksam, r.Yatsi];
          if (
            times.every(function (t, i) {
              return /^([01]\d|2[0-3]):[0-5]\d$/.test(t) && (!i || t > times[i - 1]);
            })
          ) {
            dates[r.MiladiTarihKisa.split('.').reverse().join('-')] = times;
          }
        });
      done(dates[trDate()] && dates[trDate(1)] ? dates : null);
    });
  }
  function syncPrayer() {
    var place = state.prayer,
      dates = scheduleFor(place.district);
    if (updating || Date.now() < retryAt || (dates[trDate()] && dates[trDate(1)] && dates[trDate(10)]))
      return;
    updating = true;
    fetchTimes(place.district, function (data) {
      updating = false;
      if (place !== state.prayer) return;
      retryAt = Date.now() + (data ? 43200000 : 1800000);
      if (data) {
        place.days = data;
        save();
      }
      refresh('prayer');
    });
  }
  function prayerCard() {
    var p = state.prayer,
      city = seed.cities[p.city] || '';
    var label = p.name + (city === p.name ? '' : ', ' + city);
    var out =
      '<div class="prayer-head"><h2 class="title">' +
      svg('prayer', 23) +
      names.prayer +
      '</h2>' +
      '<button data-act="location" class="place" title="' + T('Konumu değiştir') + '">' +
      svg('pin', 15) +
      escapeText(label) +
      '</button></div>';
    var dates = scheduleFor(p.district),
      times = dates[key(now)],
      next = -1;
    if (!times && updating) return out + '<div class="empty widget-state" role="status">' + svg('prayer', 46) + T('Vakitler alınıyor…') + '</div>';
    if (!times)
      return (
        out +
        '<div class="empty widget-state">' + svg('prayer', 46) + '<p class="hint">' + T('Bugünün vakitleri alınamadı.') + '</p><button class="primary" data-act="location">' + T('Vakitleri güncelle') + '</button></div>'
      );
    var time = clockTime(now);
    out += '<div class="prayer-grid">';
    times.forEach(function (t, i) {
      if (next < 0 && t > time) next = i;
      out +=
        '<div class="prayer-time' +
        (i === next ? ' upcoming' : '') +
        '"><span>' +
        prayerLabels[i] +
        '</span><strong>' +
        t +
        '</strong></div>';
    });
    var tomorrow = next < 0,
      target = tomorrow ? dates[key(new Date(now.getTime() + 86400000))] : times;
    if (tomorrow) next = 0;
    out += '</div><div class="prayer-next">';
    if (target) {
      var minutes =
        (tomorrow ? 1440 : 0) +
        (Number(target[next].slice(0, 2)) - Number(time.slice(0, 2))) * 60 +
        Number(target[next].slice(3)) -
        Number(time.slice(3));
      var text = [T('İmsaka'), T('Güneşin doğuşuna'), T('Öğleye'), T('İkindiye'), T('Akşama'), T('Yatsıya')][next];
      if (tomorrow) text = T('Yarınki imsaka');
      out +=
        '<span>' +
        text +
        '</span><strong>' +
        (minutes >= 60 ? Math.floor(minutes / 60) + ' ' + T('sa') + ' ' : '') +
        (minutes % 60) +
        ' ' + T('dk') + '</strong>';
    } else out += '<button data-act="location">' + T('Yarını güncelle') + '</button>';
    return out + '</div>';
  }
  function prayerSettings() {
    var last = Object.keys(scheduleFor(state.prayer.district)).sort().pop();
    show(
      'location',
      T('Namaz vakitleri'),
      '<label class="hint" for="province">' + T('İl') + '</label><select id="province" class="field"></select>' +
        '<label class="hint" for="district">' + T('İlçe') + '</label><select id="district" class="field"></select>' +
        '<p class="hint">' + T('Türkiye saati · Diyanet verileri, EzanVakti üzerinden.') +
        (last ? ' ' + T('Mevcut konum için son kayıt') + ' ' + last.split('-').reverse().join('.') + '.' : '') +
        '</p>' +
        '<div id="place-status" role="status"></div><div class="actions"><button id="apply" data-act="apply-location" class="primary">' + T('Kaydet') + '</button></div>'
    );
    fillOptions(el('province'), seed.cities, state.prayer.city);
    loadDistricts();
  }
  function fillOptions(select, options, selected) {
    select.options.length = 0;
    Object.keys(options).forEach(function (id) {
      select.add(new Option(options[id], id, false, id === selected));
    });
  }
  function loadDistricts() {
    var select = el('district'),
      city = el('province').value;
    select.disabled = el('apply').disabled = true;
    select.options.length = 0;
    el('place-status').textContent = T('İlçeler yükleniyor…');
    function finish(options) {
      if (select !== el('district') || city !== el('province').value) return;
      fillOptions(select, options, state.prayer.district);
      select.disabled = el('apply').disabled = !select.options.length;
      el('place-status').textContent = select.disabled
        ? T('İlçeler alınamadı. Bağlantını kontrol et.')
        : '';
    }
    if (city === '539') return finish(seed.istanbul);
    prayerRequest('ilceler/' + city, function (rows) {
      var options = {};
      if (Array.isArray(rows))
        rows.forEach(function (r) {
          if (r && /^\d{1,6}$/.test(r.IlceID) && typeof r.IlceAdi === 'string')
            options[r.IlceID] = r.IlceAdi;
        });
      if (city === state.prayer.city && !options[state.prayer.district])
        options[state.prayer.district] = state.prayer.name;
      finish(options);
    });
  }
  function applyLocation() {
    var select = el('district'),
      id = select.value,
      city = el('province').value;
    if (!id) return;
    var name = select.options[select.selectedIndex].text;
    function install(dates) {
      if (select !== el('district')) return;
      if (!dates) {
        select.disabled = el('province').disabled = el('apply').disabled = false;
        el('place-status').textContent = T('Vakitler alınamadı. Önceki konum korundu. Tekrar dene.');
        return;
      }
      state.prayer = { city: city, district: id, name: name, days: dates };
      retryAt = 0;
      save();
      close();
      refresh('prayer');
    }
    var dates = scheduleFor(id);
    if (dates[trDate()] && dates[trDate(10)]) return install(dates);
    select.disabled = el('province').disabled = el('apply').disabled = true;
    el('place-status').textContent = T('Vakitler alınıyor…');
    fetchTimes(id, install);
  }
  function weatherDescription(code) {
    if (code === 0) return T('Açık');
    if (code === 1) return T('Az bulutlu');
    if (code === 2) return T('Parçalı bulutlu');
    if (code === 3) return T('Kapalı');
    if (code === 45 || code === 48) return T('Sisli');
    if (code >= 51 && code <= 57) return T('Çisenti');
    if (code >= 61 && code <= 67) return T('Yağmurlu');
    if ((code >= 71 && code <= 77) || code === 85 || code === 86) return T('Kar yağışlı');
    if (code >= 80 && code <= 82) return T('Sağanak');
    if (code >= 95) return T('Gök gürültülü');
    return T('Hava durumu');
  }
  var wallpapers = {
    landscape: { label: 'Dağ gölü', image: 'alpine' },
    coast: { label: 'Sakin koy', image: 'coast' },
    forest: { label: 'Sisli orman', image: 'forest' },
    dunes: { label: 'Kum tepeleri', image: 'dunes' },
    silk: { label: 'İpek gradyan', image: 'silk' },
    stars: { label: 'Yıldızlı ufuk' },
    gradient: { label: 'Gradyan' }
  };
  function wallpaperChoice() {
    return Object.prototype.hasOwnProperty.call(wallpapers, state.wallpaper) ? state.wallpaper : 'landscape';
  }
  function wallpaperPicker() {
    var out = '<p class="hint">' + T('Arka plan açık ve koyu temaya uyum sağlar.') + '</p>' +
      '<div class="wallpaper-grid">';
    Object.keys(wallpapers).forEach(function (id) {
      var item = wallpapers[id];
      out += '<button class="wallpaper-choice" data-act="wallpaper" data-val="' + id +
        '" aria-pressed="' + (wallpaperChoice() === id) + '">' +
        '<span class="wallpaper-pair" aria-hidden="true">';
      ['day', 'night'].forEach(function (tone) {
        out += '<span class="wallpaper-sample sample-' + id + ' sample-' + tone + '"' +
          (item.image ? ' style="background-image:url(assets/' + item.image + '-' + tone + '.jpg)"' : '') +
          '><small>' + T(tone === 'day' ? 'Gündüz' : 'Gece') + '</small></span>';
      });
      out += '</span><span class="wallpaper-caption">' + T(item.label) + svg('check', 18) + '</span></button>';
    });
    show('wallpapers', T('Arka plan'), out + '</div><div class="actions">' +
      '<button class="primary" data-act="close">' + T('Bitti') + '</button></div>');
  }
  function displayWallpaper() {
    var selected = wallpaperChoice();
    document.documentElement.setAttribute('data-wallpaper', selected);
    var choices = document.querySelectorAll('[data-act="wallpaper"]');
    for (var i = 0; i < choices.length; i++)
      choices[i].setAttribute('aria-pressed', String(choices[i].getAttribute('data-val') === selected));
  }
  function dynamicSky() {
    return state.dynamicSky !== false;
  }
  function appearance() {
    return state.appearance === 'dark' || state.appearance === 'light' ? state.appearance : 'auto';
  }
  var nightThemes = (window.SmartSky && window.SmartSky.nightThemes) || {};
  function nightChoice() {
    return Object.prototype.hasOwnProperty.call(nightThemes, state.darkTint) ? state.darkTint : 'default';
  }
  function nightPicker() {
    var html = '<div class="night-swatches" role="group" aria-label="' + T('Koyu tema rengi') + '">';
    Object.keys(nightThemes).forEach(function (id) {
      var theme = nightThemes[id], label = T(theme.label);
      var colors = theme.swatch || [theme.accent, theme.colors[2], theme.colors[0]];
      html += '<button data-act="night-tint" data-val="' + id + '" title="' + label +
        '" aria-label="' + label + '" aria-pressed="' + (nightChoice() === id) + '">' +
        '<span style="background:linear-gradient(135deg,' + colors.join(',') + ')">' +
        svg('check', 18) + '</span></button>';
    });
    return html + '</div>';
  }
  function applyNightTint(mode) {
    var root = document.documentElement;
    var theme = nightThemes[nightChoice()];
    var active = mode === 'dark' && theme && theme.accent;
    if (active) {
      root.style.setProperty('--night-accent', theme.accent);
      root.style.setProperty('--night-panel', theme.panel);
      root.style.setProperty('--night-fill', theme.colors[2]);
      root.setAttribute('data-night-tint', nightChoice());
    } else root.removeAttribute('data-night-tint');
  }
  function paintSky() {
    var ts = timestamp();
    skyMinute = Math.floor(ts / 60000);
    if (inStation()) {
      lastSky = null;
      applyNightTint('station');
      document.documentElement.setAttribute('data-theme','dark');
      document.querySelector('meta[name="theme-color"]').setAttribute('content','#000000');
      return;
    }
    var palette = window.SmartSky
      ? window.SmartSky.palette(
          ts / 1000,
          dynamicSky() ? weatherCache.weather : null,
          weatherCache.solar,
          appearance(), nightChoice()
        )
      : null;
    var background = palette ? palette.sky : '';
    if (background === lastSky) return;
    lastSky = background;
    el('scene').style.backgroundImage = background;
    if (palette) {
      applyNightTint(palette.mode);
      document.documentElement.setAttribute('data-theme', palette.mode);
      document.querySelector('meta[name="theme-color"]').setAttribute('content', palette.chrome);
    }
  }
  function syncWeather() {
    if (weatherBusy) return;
    weatherBusy = true;
    refresh('weather');
    var url = window.SmartSky.url;
    requestData('weather', url, function (data) {
      var w = data && data.current;
      weatherBusy = false;
      weatherFailed =
        !w ||
        ![
          'time',
          'temperature_2m',
          'relative_humidity_2m',
          'apparent_temperature',
          'wind_speed_10m',
          'weather_code',
          'is_day'
        ].every(function (k) {
          return typeof w[k] === 'number' && isFinite(w[k]);
        }) ||
        w.relative_humidity_2m < 0 ||
        w.relative_humidity_2m > 100 ||
        Math.abs(w.time * 1000 - timestamp()) > 3600000;
      if (!weatherFailed) {
        weatherCache.weather = w;
        if (data.daily && Array.isArray(data.daily.sunrise) && Array.isArray(data.daily.sunset)) {
          weatherCache.solar = { sunrise: data.daily.sunrise, sunset: data.daily.sunset };
        }
        if (data.daily && Array.isArray(data.daily.time) && data.daily.time.length) {
          weatherCache.forecast = data.daily;
        }
        writeWeather();
      }
      if (currentDialog === 'forecast') el('content').innerHTML = weeklyForecast();
      paintSky();
      refreshWeatherAt = Date.now() + (weatherFailed ? 5 : 15) * 60000;
      refresh('weather');
    });
  }
  function measureTime(ts) {
    var d = turkeyDate(ts);
    var date = key(d);
    return (trDate() === date ? '' : date.split('-').reverse().join('.') + ' ') + clockTime(d);
  }
  function weeklyForecast() {
    var daily = weatherCache.forecast, rows = '', sun = '';
    var today = trDate(), last = trDate(6);
    function reading(field, i) {
      var value = daily[field] && daily[field][i];
      return typeof value === 'number' && isFinite(value) ? value : null;
    }
    if (daily && Array.isArray(daily.time)) daily.time.slice(0, 7).forEach(function (time, i) {
      if (typeof time !== 'number' || !isFinite(time)) return;
      var date = turkeyDate(time * 1000), day = key(date);
      if (day < today || day > last) return;
      var low = reading('temperature_2m_min', i), high = reading('temperature_2m_max', i);
      var code = reading('weather_code', i), rain = reading('precipitation_probability_max', i);
      var label = day === today ? T('Bugün') : days[date.getUTCDay()];
      rows += '<tr><th scope="row">' + label + '<small>' + date.getUTCDate() + ' ' +
        months[date.getUTCMonth()] + '</small></th><td>' + (code === null ? '—' : weatherDescription(code)) +
        '</td><td>' + (low === null ? '—' : Math.round(low) + '°') + ' / ' +
        (high === null ? '—' : Math.round(high) + '°') + '</td><td>' +
        (rain === null ? '—' : english ? rain + '%' : '%' + rain) + '</td></tr>';
      if (day === today) {
        var rise = reading('sunrise', i), set = reading('sunset', i);
        if (rise !== null && set !== null) sun = '<p class="forecast-sun">' +
          T('Gün doğumu') + ' <b>' + clockTime(turkeyDate(rise * 1000)) + '</b> · ' +
          T('Gün batımı') + ' <b>' + clockTime(turkeyDate(set * 1000)) + '</b></p>';
      }
    });
    if (!rows) return '<p class="hint">' +
      (weatherBusy ? T('Hava durumu alınıyor…') : T('Haftalık tahmin alınamadı.')) + '</p>';
    return sun + '<table class="forecast-table"><thead><tr><th>' + T('Gün') + '</th><th>' +
      T('Hava durumu') + '</th><th>' + T('En düşük / yüksek') + '</th><th>' + T('Yağış olasılığı') +
      '</th></tr></thead><tbody>' + rows + '</tbody></table>';
  }
  function weatherCard() {
    var controls = '<div class="row-buttons"><button class="forecast-open" data-act="forecast" aria-haspopup="dialog" title="' +
      T('7 günlük tahmin') + '">' + (english ? 'Details' : 'Detay') + '</button>' +
      button('weather-refresh', 'reset', T('Hava durumunu yenile'), 0, weatherBusy) + '</div>',
      w = weatherCache.weather;
    if (!w)
      return (
        heading('weather', names.weather, controls) +
        '<div class="empty widget-state">' + svg('weather', 52) +
        (weatherFailed ? T('Hava durumu alınamadı.') : T('Hava durumu alınıyor…')) +
        '</div>'
      );
    var sky = window.SmartSky;
    return (
      heading('weather', names.weather, controls) +
      '<div class="weather-body"><div class="conditions">' +
      (sky && sky.illustration ? sky.illustration(w) : '') +
      '<strong>' +
      Math.round(w.temperature_2m) +
      '°</strong><div>' +
      'Pendik<small>' + weatherDescription(w.weather_code) + '</small>' +
      '<small>' + T('Hissedilen') + ' ' +
      Math.round(w.apparent_temperature) +
      '°</small></div></div>' +
      '<div class="weather-metrics"><span>' + T('Dış nem') + ' <b>' +
      (english ? w.relative_humidity_2m + '%' : '%' + w.relative_humidity_2m) +
      '</b></span><span>' + T('Rüzgâr') + ' <b>' +
      Math.round(w.wind_speed_10m) +
      ' ' + T('km/sa') + '</b></span></div>' +
      '<div class="source"><a href="https://open-meteo.com/" target="_blank" rel="noopener">Open-Meteo</a> · ' +
      '<a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a> · ' +
      (weatherBusy ? T('Yenileniyor…') : (weatherFailed ? T('Son kayıt') + ' ' : '') + measureTime(w.time * 1000)) +
      '</div></div>'
    );
  }
  function roomEditor() {
    show(
      'room',
      names.humidity,
      '<form><p class="hint">' + T('En son ölçüm gösterilir. Xiaomi sensörü bağlıysa yeni okumalar otomatik gelir.') + '</p>' +
        '<label for="room-temp">' + T('Sıcaklık (°C, isteğe bağlı)') + '</label><input id="room-temp" class="field" inputmode="decimal" maxlength="6" placeholder="' + T('Örn. 22,5') + '" value="' +
        (state.room && state.room.temperature != null ? state.room.temperature : '') + '">' +
        '<label for="room-value">' + T('Bağıl nem (%)') + '</label><input id="room-value" class="field" inputmode="decimal" required maxlength="5" placeholder="0 – 100" value="' +
        (state.room ? state.room.value : '') +
        '">' +
        '<div id="room-error" role="alert"></div><div class="actions">' +
        (state.room
          ? '<button type="button" class="danger" data-act="room-clear">' + T('Ölçümü sil') + '</button>'
          : '') +
        '<button class="primary" type="submit">' + T('Kaydet') + '</button></div></form>',
      'room-value'
    );
  }
  function elapsed(timer) {
    return timer.elapsed + (timer.start ? Math.max(0, timestamp() - timer.start) : 0);
  }
  function counter(id) {
    var timer = state[id],
      running = timer.start;
    var settings = id === 'focus' ? button('minutes', 'sliders', T('Odak süresi'), 0) : '';
    return (
      heading(id, names[id], settings) +
      '<div class="counter" id="' +
      id +
      '-time"></div><div class="counter-actions"><button class="primary" data-act="run" data-val="' +
      id +
      '">' +
      svg(running ? 'pause' : 'play', 17) +
      (running ? T('Duraklat') : timer.elapsed ? T('Sürdür') : T('Başlat')) +
      '</button>' +
      button('reset', 'reset', T('Sıfırla'), id) +
      '</div>'
    );
  }
  function updateCounter(id) {
    var display = el(id + '-time');
    var timer = state[id],
      total = elapsed(timer) / 1000;
    var seconds = id === 'focus' ? Math.ceil(timer.minutes * 60 - total) : Math.floor(total);
    if (id === 'focus' && seconds <= 0) {
      // Do not publish an expiry from a newly paired device before its first clock sample.
      if (typeof state.clockOffset !== 'number' && desk && desk.paired()) {
        if (display) display.textContent = '—';
        return;
      }
      timer.start = timer.elapsed = 0;
      timer.finished = true;
      save();
      refresh(id);
      return;
    }
    var value = timer.finished ? T('Bitti!') : pad(Math.floor(seconds / 60)) + ':' + pad(seconds % 60);
    if (display && display.textContent !== value) display.textContent = value;
  }
  function widget(id) {
    if (id === 'news') return news.card();
    if (id === 'weather') return weatherCard();
    if (id === 'humidity') return desk.room(state.room);
    if (id === 'markets' || id === 'todoist' || id === 'gcal') return desk.card(id);
    if (id === 'prayer') return prayerCard();
    if (id === 'calendar') return calendar();
    if (id === 'notes') return notes();
    if (id === 'tasks') return tasks();
    return counter(id);
  }
  function refresh(id) {
    var card = el('card-' + id);
    if (!card) return;
    var list = card.querySelector('.list'),
      scroll = list ? list.scrollTop : 0;
    card.innerHTML = widget(id);
    if (list && card.querySelector('.list')) card.querySelector('.list').scrollTop = scroll;
    if (id === 'calendar') sizeBoard();
    if (id === 'focus' || id === 'watch') updateCounter(id);
  }
  function render() {
    displayWallpaper();
    var html = '';
    var visible = (station && station.display(state.pages)) || pageCards();
    visible.forEach(function (id) {
      html += '<section class="card ' + id + '" data-widget="' + id + '" id="card-' + id + '">' +
        widget(id) + '</section>';
    });
    el('cards').innerHTML = html || '<button class="glass empty-page" data-act="library">' + T('Bu panoya widget ekle') + '</button>';
    desk.rendered();
    sizeBoard();
    tick();
  }
  function displayClock(time) {
    var digits = el('digits');
    var parts = time.split(':');
    var rebuild = !lastTime || lastTime.length !== time.length;
    if (rebuild) digits.textContent = '';
    parts.forEach(function (value, i) {
      if (rebuild) {
        if (i) {
          var dots = document.createElement('span');
          dots.className = 'flip-dots';
          dots.textContent = ':';
          digits.appendChild(dots);
        }
        var face = document.createElement('span');
        face.className = 'flip-face';
        digits.appendChild(face);
      }
      var panel = digits.children[2 * i];
      var old = panel.textContent;
      if (old === value) return;
      panel.textContent = value;
      // Animate just the changing panel. Decorative leaves have no text nodes.
      if (old && !document.hidden) {
        ['base', 'upper', 'lower'].forEach(function (side) {
          var leaf = document.createElement('i');
          leaf.className = side;
          leaf.setAttribute('aria-hidden', 'true');
          leaf.setAttribute('data-value', side === 'lower' ? value : old);
          panel.appendChild(leaf);
        });
      }
    });
    digits.setAttribute('datetime', time);
    lastTime = time;
  }
  function tick() {
    var previous = now;
    var ts = timestamp();
    now = turkeyDate(ts);
    var time = clockTime(now) + (state.seconds ? ':' + pad(now.getUTCSeconds()) : '');
    if (inStation()) station.update(now,time);
    else if (time !== lastTime) displayClock(time);
    if (lastDate !== key(now)) {
      if (monthName(viewed) === monthName(previous)) viewed = monthStart(now, 0);
      lastDate = key(now);
      var month = months[now.getUTCMonth()], day = days[now.getUTCDay()];
      el('date').textContent = english ? day + ', ' + month + ' ' + now.getUTCDate()
        : now.getUTCDate() + ' ' + month + ' ' + day;
      refresh('calendar');
    }
    updateCounter('focus');
    updateCounter('watch');
    if (el('card-news')) news.tick();
    var minute = Math.floor(ts / 60000);
    if (minute !== skyMinute) paintSky();
    if (
      window.SmartSky &&
      (dynamicSky() || appearance() === 'auto' || el('card-weather')) &&
      Date.now() >= refreshWeatherAt &&
      !weatherBusy
    )
      syncWeather();
    if (el('card-humidity') && state.room && lastRoomDay !== trDate()) {
      lastRoomDay = trDate();
      refresh('humidity');
    }
    if (el('card-prayer') && prayerMinute !== minute) {
      prayerMinute = minute;
      syncPrayer();
      refresh('prayer');
    }
  }

  function show(type, title, html, focusId) {
    if (el('overlay').hidden) opener = document.activeElement;
    currentDialog = type;
    el('dialog').setAttribute('data-view', type);
    el('title').textContent = title;
    el('content').innerHTML = html;
    el('overlay').hidden = false;
    document.body.style.overflow = 'hidden';
    el('board').setAttribute('aria-hidden', 'true');
    (focusId ? el(focusId) : el('dialog')).focus();
  }
  function close() {
    if (currentDialog === 'invite' || currentDialog === 'sync') el('content').innerHTML = '';
    el('overlay').hidden = true;
    el('board').removeAttribute('aria-hidden');
    document.body.style.overflow = '';
    currentDialog = '';
    if (opener && document.body.contains(opener)) opener.focus();
  }
  function rowLabel(id, text) {
    return (
      svg(id, 23) +
      '<span class="row-label">' +
      names[id] +
      (text ? '<small>' + text + '</small>' : '') +
      '</span>'
    );
  }
  function library() {
    var out = '';
    Object.keys(names).forEach(function (id) {
      var added = id === 'clock' ? state.clock : pageCards().indexOf(id) !== -1;
      out +=
        '<button class="choice" data-kind="' +
        id +
        '" data-act="add" data-val="' +
        id +
        '"' +
        (added ? ' disabled' : '') +
        '><span class="row ' +
        id +
        '">' +
        rowLabel(id) +
        (added ? '<span class="status">' + T('Eklendi') + '</span>' : svg('plus')) +
        '</span></button>';
    });
    show(
      'library',
      T('Widget ekle'),
      out +
        '<div class="actions"><button class="primary" data-act="layout">' + T('Panoyu düzenle') + '</button></div>'
    );
  }
  function sample(t) {
    return t.sample;
  }
  function layout() {
    var modes = { auto: T('Otomatik'), light: english ? 'Light' : 'Açık', dark: T('Koyu') };
    var active = inStation();
    var out = '<div class="theme-options designs" role="group" aria-label="' + T('Ekran düzeni') + '">' +
      '<button data-act="design" data-val="board" aria-pressed="' + !active + '">' + T('Klasik pano') + '</button>' +
      '<button data-act="design" data-val="station" aria-pressed="' + active + '">' + T('Bekleme İstasyonu') + '</button></div>';
    if (!station) out = '<p class="hint">' + T('Bekleme ekranı yüklenemedi.') + ' <a href="/ipad">' + T('Güncel panoyu aç') + '</a></p>';
    out += '<div class="theme-options designs" role="group" aria-label="' + T('Dil') + '">' +
      '<button data-act="language" data-val="tr" lang="tr" aria-pressed="' + !english + '">Türkçe</button>' +
      '<button data-act="language" data-val="en" lang="en" aria-pressed="' + english + '">English</button></div>';
    if (active) {
      return show('layout',T('Görünüm ayarları'),out +
        '<p class="hint">' + T('Analog ve dijital arasında geçmek için saate dokun. Widget değiştirmek için sağ tarafı yukarı veya aşağı kaydır.') + '</p>' +
        '<p class="hint">' + T('Kartları klasik panodaki üç sayfadan seçebilirsin. Bu görünüm yalnızca bu cihazda kullanılır.') + '</p>' +
        '<div class="actions"><button class="primary" data-act="close">' + T('Bitti') + '</button></div>');
    }
    out += '<div class="theme-options" role="group" aria-label="' + T('Görünüm') + '">';
    Object.keys(modes).forEach(function (mode) {
      out +=
        '<button data-act="appearance" data-val="' +
        mode +
        '" aria-pressed="' +
        (mode === appearance()) +
        '">' +
        modes[mode] +
        '</button>';
    });
    out += '</div>' + nightPicker() + '<p class="hint">' + T('Kart başlığına basılı tutup sürükle veya aşağıdaki tutamaçları kullan.') + '</p>';
    if (state.clock) {
      out +=
        '<div class="row">' +
        rowLabel('clock') +
        '<div class="row-buttons">' +
        button('remove', 'minus', T('Saati kaldır'), 'clock') +
        '</div></div>';
    }
    pageCards().forEach(function (id, i) {
      out +=
        '<div class="row layout-widget ' + id + '" data-widget="' + id + '">' +
        '<span class="drag-grip" aria-hidden="true">' + svg('grip', 19) + '</span>' +
        rowLabel(id) +
        '<div class="width-options" role="group" aria-label="' + names[id] + ' ' + T('genişliği') + '">' +
        '<button data-act="box" data-val="' + id + '" aria-pressed="' + !state.fullWidth[id] + '">' + T('Kutu') + '</button>' +
        '<button data-act="wide" data-val="' + id + '" aria-pressed="' + !!state.fullWidth[id] + '">' + T('Tam genişlik') + '</button></div>' +
        '<div class="row-buttons">' +
        button('up', 'up', names[id] + ' ' + T('önceye taşı'), i, i === 0) +
        button('down', 'down', names[id] + ' ' + T('sonraya taşı'), i, i === pageCards().length - 1) +
        button('remove', 'minus', names[id] + ' ' + T('kaldır'), id) +
        '</div></div>';
    });
    out +=
      '<label class="option"><input type="checkbox" id="dynamic-sky"' +
      (dynamicSky() ? ' checked' : '') +
      '>' + T('Hava durumuna göre renklendir') + '</label>';
    if (state.clock)
      out +=
        '<label class="option"><input type="checkbox" id="seconds"' +
        (state.seconds ? ' checked' : '') +
        '>' + T('Saniyeleri göster') + '</label>';
    out +=
      '<button class="new-task" data-act="library">' +
      svg('plus', 20) +
      T('Widget ekle') + '</button><div class="actions">';
    if (state.tasks.some(sample) || state.notes.some(sample))
      out += '<button class="danger" data-act="clear">' + T('Örnekleri temizle') + '</button>';
    show(
      'layout',
      T('Panoyu düzenle'),
      out + '<button class="primary" data-act="close">' + T('Bitti') + '</button></div>'
    );
  }
  function editActions() {
    return (
      '<div class="actions">' +
      (editIndex < 0 ? '' : '<button type="button" class="danger" data-act="delete">' + T('Sil') + '</button>') +
      '<button class="primary" type="submit">' + T('Kaydet') + '</button></div>'
    );
  }
  function editor(type, index) {
    editIndex = index;
    var html = '<form id="editor">',
      title,
      item;
    if (type === 'note') {
      item = state.notes[index] || { title: '', body: '', color: 0 };
      color = item.color;
      title = index < 0 ? T('Yeni not') : T('Notu düzenle');
      html +=
        '<input class="field" id="text" aria-label="' + T('Başlık') + '" maxlength="110" placeholder="' + T('Başlık') + '"><textarea class="field" id="body" aria-label="' + T('Not') + '" placeholder="' + T('Notunu yaz…') + '" rows="6"></textarea><div class="colors">';
      colors.forEach(function (c, i) {
        html +=
          '<button type="button" class="icon" aria-label="' +
          colorNames[i] +
          '" aria-pressed="' +
          (i === color) +
          '" data-act="color" data-val="' +
          i +
          '"><i style="background:' +
          c +
          '"></i></button>';
      });
      html += '</div>';
    } else {
      item = state.tasks[index];
      title = index < 0 ? T('Yeni görev') : T('Görevi düzenle');
      html +=
        '<input class="field" id="text" required maxlength="250" aria-label="' + T('Görev') + '" placeholder="' + T('Ne yapmak istiyorsun?') + '">';
    }
    show(type, title, html + editActions() + '</form>', 'text');
    el('text').value = type === 'note' ? item.title : item ? item.text : '';
    if (type === 'note') el('body').value = item.body;
    if (item && item.sample) {
      el('text').value = T(el('text').value);
      if (type === 'note') el('body').value = T(item.body);
    }
  }
  function events() {
    var out = '<div class="list">';
    (state.events[key(selected)] || []).forEach(function (text, i) {
      out +=
        '<div class="row"><button class="event-text" data-act="event" data-val="' +
        i +
        '">' +
        escapeText(text) +
        '</button>' +
        button('event', 'right', T('Etkinliği düzenle'), i) +
        '</div>';
    });
    if (!state.events[key(selected)]) out += '<p class="hint">' + T('Bu gün için etkinlik yok.') + '</p>';
    out +=
      '</div><div class="actions"><button class="primary" data-act="event" data-val="-1">' +
      svg('plus', 18) +
      T('Etkinlik ekle') + '</button></div>';
    show('events', formatted(selected), out);
  }
  function eventEditor(index) {
    editIndex = index;
    show(
      'event',
      formatted(selected),
      '<form><input class="field" id="text" aria-label="' + T('Etkinlik') + '" placeholder="' + T('Etkinlik yaz…') + '" maxlength="250" required>' +
        editActions() +
        '</form>',
      'text'
    );
    if (index >= 0) el('text').value = state.events[key(selected)][index];
  }
  function commit(remove) {
    var text = remove ? '' : el('text').value.trim(),
      data,
      list,
      cardId;
    if (currentDialog === 'minutes') {
      if (!/^([1-9][0-9]?)$/.test(text)) {
        el('text').focus();
        return;
      }
      state.focus = { minutes: Number(text), elapsed: 0, start: 0 };
      save();
      refresh('focus');
      close();
      return;
    }
    if (!remove && !text && !(currentDialog === 'note' && el('body').value.trim())) {
      el('text').focus();
      return;
    }
    if (currentDialog === 'note') {
      cardId = 'notes';
      list = state.notes;
      data = { title: text, body: el('body').value.trim(), color: color };
    } else if (currentDialog === 'task') {
      cardId = 'tasks';
      list = state.tasks;
      data = { text: text, done: editIndex >= 0 && list[editIndex].done };
    } else {
      cardId = 'calendar';
      list = state.events[key(selected)] || [];
      state.events[key(selected)] = list;
      data = text;
    }
    if (remove) list.splice(editIndex, 1);
    else if (editIndex >= 0) list[editIndex] = data;
    else if (cardId === 'notes') list.unshift(data);
    else list.push(data);
    if (cardId === 'calendar' && !list.length) delete state.events[key(selected)];
    save();
    refresh(cardId);
    if (cardId === 'calendar') events();
    else {
      if (editIndex < 0) {
        var scroller = el(cardId + '-list');
        if (scroller) scroller.scrollTop = cardId === 'notes' ? 0 : scroller.scrollHeight;
      }
      close();
    }
  }
  var mediaKey = 'smartdesk.remote',
    mediaToken = '',
    sending = false;
  try {
    mediaToken = localStorage.getItem(mediaKey) || '';
  } catch (e) {}
  function rememberRemote(token) {
    mediaToken = token;
    try {
      if (token) localStorage.setItem(mediaKey, token);
      else localStorage.removeItem(mediaKey);
    } catch (e) {}
  }
  function musicDialog() {
    var html;
    if (location.protocol !== 'http:') {
      html =
        '<p class="hint">' + T('Müzik kontrolü için panoyu Mac’te SmartDesk.command dosyasının gösterdiği yerel ağ adresinden aç.') + '</p>';
    } else if (!mediaToken) {
      html =
        '<form><p class="hint">' + T('Mac’te SmartDesk klasöründen') + ' <b>Muzik.command</b> ' + T('dosyasını aç. Terminal’de görünen 6 haneli kodu gir.') + '</p>' +
        '<input class="field" id="pair-code" aria-label="' + T('Eşleştirme kodu') + '" type="tel" required pattern="[0-9]{6}" autocomplete="off" maxlength="6" placeholder="' + T('Eşleştirme kodu') + '">' +
        '<div class="actions"><button class="primary" type="submit">' + T('Mac ile eşleştir') + '</button></div></form>';
    } else {
      html =
        '<p class="hint">' + T('Mac’te müziği başlat. Buradaki tuşlar Mac’in medya tuşlarını dinleyen oynatıcıyı kontrol eder.') + '</p>' +
        '<div class="player">' +
        button('media', 'previous', T('Önceki parça'), 'previous') +
        button('media', 'transport', T('Oynat veya duraklat'), 'toggle') +
        button('media', 'next', T('Sonraki parça'), 'next') +
        '</div>' +
        '<button class="danger" data-act="media" data-val="unlink">' + T('Eşleştirmeyi kaldır') + '</button>';
    }
    show('music', T('Mac müzik kontrolü'), html + '<p class="hint" id="music-status" role="status"></p>');
    if (sending) el('music-status').textContent = T('Mac’e bağlanılıyor…');
  }
  function sendMedia(action) {
    if (sending) return;
    var pair = action === 'pair',
      message = pair ? el('pair-code').value.trim() : action + ' ' + mediaToken;
    function status(text) {
      if (currentDialog === 'music') el('music-status').textContent = text;
    }
    if (pair && !/^\d{6}$/.test(message)) return status(T('6 haneli kodu gir.'));
    sending = true;
    status(T('Mac’e bağlanılıyor…'));
    var xhr = new XMLHttpRequest();
    xhr.open('POST', '/api/media', true);
    xhr.setRequestHeader('X-SmartDesk', 'media');
    xhr.timeout = 5500;
    xhr.onerror = xhr.ontimeout = function () {
      sending = false;
      status(T('Mac’e ulaşılamadı. Wi-Fi bağlantısını ve SmartDesk sunucusunu kontrol et.'));
    };
    xhr.onload = function () {
      sending = false;
      if (pair && xhr.status === 200 && /^[a-f0-9]{64}$/.test(xhr.responseText)) {
        rememberRemote(xhr.responseText);
        if (currentDialog === 'music') musicDialog();
        status(T('Mac eşleştirildi.'));
      } else if (!pair && (xhr.status === 401 || (xhr.status === 204 && action === 'unlink'))) {
        rememberRemote('');
        if (currentDialog === 'music') musicDialog();
        status(T('Yeniden bağlanmak için Mac’ten yeni bir kod al.'));
      } else if (xhr.status === 204) status(T('Komut Mac’e gönderildi.'));
      else if (xhr.status === 403)
        status(
          T('Mac’te Erişilebilirlik izni gerekiyor. SmartDesk.command ile başlattığın sunucuda tekrar dene.')
        );
      else if (xhr.status === 410) status(T('Yeni kod için Mac’te Muzik.command dosyasını aç.'));
      else if (xhr.status === 401) status(T('Kod hatalı. Terminal’deki kodu kontrol et.'));
      else if (xhr.status === 429) status(T('Biraz bekleyip tekrar dene.'));
      else status(T('Mac komutu çalıştıramadı. SmartDesk sunucusunu kontrol et.'));
    };
    xhr.send(message);
  }
  // iOS 9 uses Application Cache. Only the home-screen window's own status
  // can confirm its local copy, since Safari may use separate storage.
  var homeScreen = window.navigator.standalone === true;
  var ipad = homeScreen || /iPad/.test(window.navigator.userAgent);
  var appCache;
  try {
    appCache = document.documentElement.hasAttribute('manifest') ? window.applicationCache : null;
  } catch (e) {
    appCache = null;
  }
  function offlineState() {
    if (!appCache) return 'unsupported';
    if (appCache.status === 1) return 'ready';
    if (appCache.status === 4) return 'update';
    if (appCache.status === 2 || appCache.status === 3) return 'loading';
    return 'missing';
  }
  function displayOfflineState() {
    if (!ipad) return;
    var status = offlineState();
    var messages = {
      ready: T('Çevrimdışı kullanıma hazır'),
      update: T('Yeni sürüm hazır. Panoyu yenile.'),
      loading: T('Pano dosyaları kontrol ediliyor…'),
      missing: T('Pano dosyaları kaydedilemedi. Sunucuya bağlıyken yeniden dene.'),
      unsupported: T('Bu tarayıcıda çevrimdışı açılış doğrulanamıyor.')
    };
    var label = homeScreen ? messages[status] : T('Ana ekrana ekle');
    var control = el('expand');
    control.title = label;
    control.setAttribute('aria-label',label);
    control.innerHTML = svg(homeScreen ? status==='ready'?'saved':'download' : 'share',21);
    if (el('offline-status')) el('offline-status').textContent = messages[status];
  }
  function applicationHelp() {
    if (!homeScreen) {
      show('install',T('SmartDesk’i iPad’e ekle'),
        '<ol class="install-steps"><li>' + T('Safari araç çubuğundaki') + ' '+svg('share',18)+' <b>' + T('Paylaş') + '</b>' + (english ? '.' : ' ' + T('düğmesine dokun.')) + '</li>'+
        '<li><b>' + T('Ana Ekrana Ekle') + '</b> ' + T('seçeneğini seçip') + ' <b>' + T('Ekle') + '</b>' + (english ? '.' : ' ' + T('düğmesine dokun.')) + '</li>'+
        '<li>' + T('Sunucuya bağlıyken iPad’in ana ekranındaki SmartDesk simgesini aç.') + '</li>'+
        '<li>' + T('Sağ üstteki bulut simgesine dokunarak çevrimdışı durumunu kontrol et.') + '</li></ol>'+
        '<p class="hint">' + T('Ana ekran ve Safari ayrı kayıt alanları kullanabilir. Yeni kayıtlarını ana ekrandaki uygulamada oluştur.') + '</p>');
      return;
    }
    show('offline','SmartDesk · iPad',
      '<p id="offline-status" role="status"></p>'+
      '<p class="hint">' + T('Pano dosyaları kaydedilince saat, takvim, görevler, notlar, sayaçlar ve indirilmiş namaz vakitleri çevrimdışı kullanılabilir.') + '</p>'+
      '<p class="hint">' + T('Cihazlar arasında eşitleme için sunucuya bağlan. Güncel haberler, fiyatlar ve Todoist için sunucunun internet bağlantısı gerekir.') + '</p>'+
      '<div class="actions"><button class="primary" data-act="reload">' + T('Panoyu yenile') + '</button></div>');
    displayOfflineState();
  }
  function setupIpad() {
    if (!ipad) return;
    if (homeScreen) document.querySelector('header').style.paddingTop = '32px';
    el('expand').setAttribute('data-act','application');
    if (appCache && appCache.addEventListener) {
      ['checking','downloading','cached','noupdate','updateready','error','obsolete'].forEach(function(name) {
        appCache.addEventListener(name,displayOfflineState);
      });
    }
    window.addEventListener('pageshow',displayOfflineState);
    displayOfflineState();
  }
  function fullscreenHelp() {
    show(
      'help',
      T('Tam ekran'),
      '<p class="hint">' + T('iPad’de Safari’nin Paylaş menüsünden “Ana Ekrana Ekle” seçeneğine dokun. Ardından SmartDesk’i ana ekrandaki simgesinden aç.') + '</p><p class="hint">' + T('Panoyu kullanacağın görünümde kayıt yap. Safari ve ana ekran farklı depolama alanları kullanabilir.') + '</p>'
    );
  }
  function fullElement() {
    return document.fullscreenElement || document.webkitFullscreenElement;
  }
  function fullscreen() {
    var root = document.documentElement,
      request = root.requestFullscreen || root.webkitRequestFullscreen;
    if (fullElement()) (document.exitFullscreen || document.webkitExitFullscreen).call(document);
    else if (request) {
      var result = request.call(root);
      if (result && result.then) result.then(null, fullscreenHelp);
    } else fullscreenHelp();
  }
  function updateExpand() {
    if (station) {
      el('station-expand').innerHTML = svg(fullElement() ? 'shrink' : 'expand', 20);
      el('station-expand').setAttribute('aria-label', fullElement() ? T('Tam ekrandan çık') : T('Tam ekran'));
    }
    if (ipad) return;
    el('expand').innerHTML = svg(fullElement() ? 'shrink' : 'expand', 21);
    el('expand').title = fullElement() ? T('Tam ekrandan çık') : T('Tam ekran');
    el('expand').setAttribute('aria-label', el('expand').title);
  }
  function click(action, v, b) {
    var i = Number(v),
      other,
      timer;
    if (action === 'page' || action === 'sync' || action === 'feed' || action.indexOf('desk-') === 0)
      return desk.action(action, v);
    if (action.indexOf('news-') === 0) return news.action(action, i);
    switch (action) {
      case 'use-tab':
        if (store && !el('tab-conflict').hidden) {
          desk.changed();
          store.save(JSON.stringify(state), true);
        }
        break;
      case 'language':
        if ((el('tab-conflict').hidden && el('warning').hidden) || window.confirm(T('Kaydedilemeyen değişiklikler kaybolabilir. Sayfa yenilensin mi?')))
          window.SmartLang.change(v);
        break;
      case 'design':
        close();
        station.enable(v === 'station');
        paintSky();
        render();
        window.scrollTo(0,0);
        break;
      case 'dial':
        station.toggle();
        break;
      case 'step':
        station.step(i);
        break;
      case 'library':
        library();
        break;
      case 'location':
        prayerSettings();
        break;
      case 'forecast':
        show('forecast', 'Pendik · ' + T('7 günlük tahmin'), weeklyForecast());
        break;
      case 'weather-refresh':
        syncWeather();
        break;
      case 'reload':
        if (ipad && navigator.onLine===false && offlineState()!=='ready' && offlineState()!=='update') {
          window.alert(T('Çevrimdışı kopya doğrulanamadı. Bağlantı kurulunca tekrar dene.'));
          break;
        }
        if ((el('tab-conflict').hidden && el('warning').hidden) || window.confirm(T('Kaydedilemeyen değişiklikler kaybolabilir. Sayfa yenilensin mi?'))) {
          window.location.reload();
        }
        break;
      case 'room':
        roomEditor();
        break;
      case 'room-clear':
        delete state.room;
        save();
        refresh('humidity');
        close();
        break;
      case 'apply-location':
        applyLocation();
        break;
      case 'wallpapers':
        wallpaperPicker();
        break;
      case 'wallpaper':
        if (!Object.prototype.hasOwnProperty.call(wallpapers, v)) break;
        state.wallpaper = v;
        displayWallpaper();
        save();
        break;
      case 'night-tint':
        if (!Object.prototype.hasOwnProperty.call(nightThemes, v)) break;
        state.darkTint = v;
        persist();
        paintSky();
        var swatches = document.querySelectorAll('[data-act="night-tint"]');
        for (var sw = 0; sw < swatches.length; sw++)
          swatches[sw].setAttribute('aria-pressed', String(swatches[sw].getAttribute('data-val') === v));
        break;
      case 'appearance':
        state.appearance = v;
        save();
        paintSky();
        var modes = document.querySelectorAll('[data-act="appearance"]');
        for (var j = 0; j < modes.length; j++)
          modes[j].setAttribute(
            'aria-pressed',
            modes[j].getAttribute('data-val') === v ? 'true' : 'false'
          );
        tick();
        break;
      case 'layout':
        layout();
        break;
      case 'music':
        musicDialog();
        break;
      case 'media':
        sendMedia(v);
        break;
      case 'application':
        applicationHelp();
        break;
      case 'expand':
        fullscreen();
        break;
      case 'close':
        close();
        break;
      case 'add':
        if (v === 'clock') state.clock = true;
        else pageCards().push(v);
        save();
        close();
        render();
        var added = el(v === 'clock' ? 'hero' : 'card-' + v);
        if (added.getBoundingClientRect().bottom > window.innerHeight) added.scrollIntoView(false);
        break;
      case 'remove':
        if (v === 'clock') state.clock = false;
        else pageCards().splice(pageCards().indexOf(v), 1);
        save();
        render();
        layout();
        break;
      case 'box':
      case 'wide':
        state.fullWidth[v] = action === 'wide';
        save();
        sizeBoard();
        var choices = b.parentNode.getElementsByTagName('button');
        for (var n = 0; n < choices.length; n++)
          choices[n].setAttribute('aria-pressed', choices[n] === b ? 'true' : 'false');
        break;
      case 'up':
      case 'down':
        other = i + (action === 'up' ? -1 : 1);
        moveWidget(i, other);
        break;
      case 'clear':
        state.notes = state.notes.filter(function (t) {
          return !t.sample;
        });
        state.tasks = state.tasks.filter(function (t) {
          return !t.sample;
        });
        save();
        render();
        layout();
        break;
      case 'month':
      case 'today':
        viewed = action === 'today' ? monthStart(turkeyDate(timestamp()), 0) : monthStart(viewed, i);
        refresh('calendar');
        break;
      case 'day':
        selected = new Date(i);
        events();
        break;
      case 'event':
        eventEditor(i);
        break;
      case 'task':
      case 'note':
        editor(action, i);
        break;
      case 'toggle':
        state.tasks[i].done = !state.tasks[i].done;
        save();
        refresh('tasks');
        break;
      case 'color':
        color = i;
        document.querySelector('.colors [aria-pressed=true]').setAttribute('aria-pressed', 'false');
        b.setAttribute('aria-pressed', 'true');
        break;
      case 'delete':
        if (window.confirm(T('Bu kaydı silmek istiyor musun?'))) commit(true);
        break;
      case 'minutes':
        show(
          'minutes',
          T('Odak süresi'),
          '<form><p class="hint">' + T('1 ile 99 dakika arasında bir süre seç. Kaydettiğinde sayaç sıfırlanır.') + '</p><input class="field" type="number" min="1" max="99" required id="text" aria-label="' + T('Dakika') + '" value="' +
            state.focus.minutes +
            '"><div class="actions"><button class="primary">' + T('Kaydet') + '</button></div></form>',
          'text'
        );
        break;
      case 'reset':
      case 'run':
        timer = state[v];
        timer.finished = false;
        if (action === 'reset') timer.start = timer.elapsed = 0;
        else if (timer.start) {
          timer.elapsed = elapsed(timer);
          timer.start = 0;
        } else {
          timer.start = timestamp();
          timer.corrected = true;
        }
        save();
        refresh(v);
        break;
    }
  }
  // Touch events also work in iOS 9, before Safari supported Pointer Events.
  // A short swipe still scrolls the board. Only the editor grips drag immediately.
  var drag = null, ignoreClickUntil = 0;
  function widgetAt(node) {
    while (node && node !== document) {
      if (node.getAttribute && node.getAttribute('data-widget')) return node;
      node = node.parentNode;
    }
    return null;
  }
  function dragStart(e) {
    if (inStation()) return;
    var touch = e.touches;
    if (drag || (touch ? touch.length !== 1 : e.button !== 0)) return;
    var source = widgetAt(e.target);
    if (!source || pageCards().length < 2) return;
    var editor = source.classList.contains('layout-widget');
    var onGrip = false;
    for (var node = e.target; node !== source; node = node.parentNode) {
      if (node.tagName === 'A' || (node.tagName === 'BUTTON' && node.getAttribute('data-act') !== 'today')) return;
      if (node.classList.contains('drag-grip')) onGrip = true;
    }
    if (editor && !onGrip && touch) return;
    var p = touch ? touch[0] : e;
    drag = {
      source: source, editor: editor, touch: !!touch,
      x: p.clientX, y: p.clientY, target: null
    };
    if (touch && onGrip) {
      e.preventDefault();
      beginDrag();
    } else if (touch) drag.timer = setTimeout(beginDrag, 360);
  }
  function beginDrag() {
    if (!drag || drag.badge) return;
    var id = drag.source.getAttribute('data-widget');
    var badge = document.createElement('div');
    badge.className = 'drag-badge';
    badge.innerHTML = svg(id, 20) + names[id];
    badge.setAttribute('aria-hidden', 'true');
    document.body.appendChild(badge);
    document.body.classList.add('dragging');
    drag.source.classList.add('drag-source');
    drag.badge = badge;
    positionDrag();
    drag.scroll = setInterval(function () {
      var distance = drag.y < 52 ? -10 : drag.y > window.innerHeight - 52 ? 10 : 0;
      if (!distance) return;
      if (drag.editor) el('overlay').scrollTop += distance;
      else window.scrollBy(0, distance);
      positionDrag();
    }, 24);
  }
  function positionDrag() {
    var x = Math.max(8, Math.min(drag.x - drag.badge.offsetWidth / 2, window.innerWidth - drag.badge.offsetWidth - 8));
    var y = drag.y > 70 ? drag.y - 58 : drag.y + 14;
    drag.badge.style.webkitTransform = drag.badge.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0)';
    var target = widgetAt(document.elementFromPoint(drag.x, drag.y));
    if (target && (target === drag.source || target.parentNode !== drag.source.parentNode)) target = null;
    if (drag.target === target) return;
    if (drag.target) drag.target.classList.remove('drag-target');
    drag.target = target;
    if (target) target.classList.add('drag-target');
  }
  function dragMove(e) {
    if (!drag || drag.touch !== !!e.touches) return;
    if (e.touches && e.touches.length !== 1) return cancelDrag();
    var p = drag.touch ? e.touches[0] : e;
    if (!drag.badge) {
      if (Math.abs(p.clientX - drag.x) + Math.abs(p.clientY - drag.y) < 8) return;
      if (drag.touch) return cancelDrag();
      beginDrag();
    }
    e.preventDefault();
    drag.x = p.clientX;
    drag.y = p.clientY;
    positionDrag();
  }
  function cancelDrag() {
    if (!drag) return;
    clearTimeout(drag.timer);
    clearInterval(drag.scroll);
    if (drag.badge) {
      document.body.removeChild(drag.badge);
      document.body.classList.remove('dragging');
      drag.source.classList.remove('drag-source');
      if (drag.target) drag.target.classList.remove('drag-target');
    }
    drag = null;
  }
  function drop(e) {
    if (!drag || drag.touch !== !!e.changedTouches) return;
    var current = drag;
    cancelDrag();
    if (!current.badge) return;
    e.preventDefault();
    ignoreClickUntil = Date.now() + (current.touch ? 350 : 30);
    if (!current.target) return;
    var from = pageCards().indexOf(current.source.getAttribute('data-widget'));
    var to = pageCards().indexOf(current.target.getAttribute('data-widget'));
    if (from < 0 || to < 0) return;
    moveWidget(from, to);
  }
  function moveWidget(from, to) {
    pageCards().splice(to, 0, pageCards().splice(from, 1)[0]);
    save();
    // Move the real nodes to preserve list scroll positions and active controls.
    var cards = el('cards');
    var anchor = cards.children[to + (from < to ? 1 : 0)] || null;
    cards.insertBefore(cards.children[from], anchor);
    sizeBoard();
    if (currentDialog === 'layout') {
      var scroll = el('overlay').scrollTop;
      layout();
      el('overlay').scrollTop = scroll;
    }
  }
  [el('cards'), el('dialog')].forEach(function (root) {
    root.addEventListener('mousedown', dragStart);
    root.addEventListener('touchstart', dragStart, false);
    root.addEventListener('touchmove', dragMove, false);
    root.addEventListener('touchend', drop);
    root.addEventListener('touchcancel', cancelDrag);
  });
  document.addEventListener('mousemove', dragMove);
  document.addEventListener('mouseup', drop);
  window.addEventListener('blur', cancelDrag);
  window.addEventListener('resize', cancelDrag);
  document.addEventListener('click', function (e) {
    if (Date.now() < ignoreClickUntil) {
      e.preventDefault();
      return;
    }
    var b = e.target;
    if (b === el('overlay')) {
      close();
      return;
    }
    while (b && b !== document && !b.getAttribute('data-act')) b = b.parentNode;
    if (b && b !== document && !b.disabled)
      click(b.getAttribute('data-act'), b.getAttribute('data-val'), b);
  });
  document.addEventListener('submit', function (e) {
    e.preventDefault();
    if (currentDialog === 'rss') return news.save();
    if (currentDialog === 'sync') return desk.connect();
    if (currentDialog === 'music') return sendMedia('pair');
    if (currentDialog === 'room') {
      var input = el('room-value'),
        raw = input.value.trim().replace(',', '.');
      if (!/^\d{1,3}(\.\d)?$/.test(raw) || Number(raw) > 100) {
        el('room-error').textContent = T('0 ile 100 arasında bir değer gir.');
        input.focus();
        return;
      }
      var temp = el('room-temp').value.trim().replace(',', '.');
      if (temp && (!/^-?\d{1,2}(\.\d{1,2})?$/.test(temp) || Number(temp)<-50 || Number(temp)>85)) {
        el('room-error').textContent = T('Sıcaklık −50 ile 85 °C arasında olmalı.');
        return;
      }
      state.room = { value: Number(raw), temperature:temp ? Number(temp) : null, time: timestamp() };
      save();
      refresh('humidity');
      close();
      return;
    }
    commit(false);
  });
  document.addEventListener('change', function (e) {
    if (e.target.id === 'province') loadDistricts();
    if (e.target.id === 'dynamic-sky') {
      state.dynamicSky = e.target.checked;
      save();
      paintSky();
      tick();
    }
    if (e.target.id === 'seconds') {
      state.seconds = e.target.checked;
      save();
      sizeBoard();
      tick();
    }
  });
  document.addEventListener('keydown', function (e) {
    if (drag && e.keyCode === 27) return cancelDrag();
    if (!currentDialog) return;
    if (e.keyCode === 27) close();
    if (e.keyCode === 9) {
      var fields = el('dialog').querySelectorAll('button:not([disabled]),input,textarea,select');
      var first = fields[0],
        last = fields[fields.length - 1];
      if (e.shiftKey && (document.activeElement === first || document.activeElement === el('dialog'))) {
        last.focus();
        e.preventDefault();
      } else if (!e.shiftKey && document.activeElement === last) {
        first.focus();
        e.preventDefault();
      }
    }
  });
  document.addEventListener('fullscreenchange', updateExpand);
  document.addEventListener('webkitfullscreenchange', updateExpand);
  window.addEventListener('resize', sizeBoard);
  window.addEventListener('pageshow', tick);
  window.addEventListener('pageshow', syncClock);
  window.addEventListener('online', function () {
    if (!scheduleFor(state.prayer.district)[trDate()]) {
      retryAt = 0;
      prayerMinute = undefined;
      tick();
    }
    syncClock();
  });
  document.addEventListener('visibilitychange', function () {
    if (!document.hidden) syncClock();
  });
  setupIpad();
  if (station) el('station-expand').hidden = homeScreen;
  try {
    render();
  } catch (error) {
    if (!inStation()) throw error;
    document.body.classList.remove('station');
    station = null;
    el('cards').removeAttribute('style');
    paintSky();
    render();
  }
  desk.start();
  window.smartDeskReady = true;
  setInterval(syncClock, 900000);
  setInterval(tick, 1000);
})();
