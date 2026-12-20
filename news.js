/* ES5 for older iPads. Only the feed address persists, separately from the board. */
window.createNews = function (svg, button, escapeText, measureTime, show, close) {
  'use strict';
  var T = window.SmartLang.text;
  var key = 'smartdesk.rss.url', url = '', source = '', items = [], index = 0;
  var paused = false, request = null, failed = false, retry = 0, advanceAt = 0, swipe = null;
  function el(id) { return document.getElementById(id); }

  function safeLink(value) {
    if (!/^https?:\/\/[^/]/i.test(value) || /[\s\\<>"]/.test(value) ||
        value.split('/')[2].indexOf('@') >= 0 || value.length > 4096) return '';
    var link = document.createElement('a');
    link.href = value;
    return link.hostname && /^https?:$/.test(link.protocol) ? link.href : '';
  }
  function feedAddress(value) {
    var link = safeLink(value);
    return link.length <= 2048 && /^https:\/\/[a-z0-9.-]+\.[a-z][a-z0-9-]*\//i.test(link) &&
      link.indexOf('#') < 0 ? link : '';
  }
  try {
    localStorage.removeItem('smartdesk.news.v1');
    url = feedAddress(localStorage.getItem(key) || '');
  } catch (e) { /* Storage may be unavailable. */ }

  function parse(xml, address) {
    if (!xml || xml.length > 1000000 || /<!DOCTYPE|<!ENTITY/i.test(xml)) return null;
    var doc = new DOMParser().parseFromString(xml, 'application/xml');
    if (doc.getElementsByTagName('parsererror').length) return null;
    function field(row, name) {
      for (var n = row.firstChild; n; n = n.nextSibling) {
        if (n.localName === name && (!n.prefix || name === 'date')) return n.textContent.trim();
      }
      return '';
    }
    function title(row) {
      return field(row, 'title').replace(/<[^>]*>/g, ' ').replace(/&amp;/g, '&')
        .replace(/&nbsp;|\s+/g, ' ').trim().slice(0, 350);
    }
    var atom = doc.documentElement.localName === 'feed';
    var channel = atom ? doc.documentElement : doc.getElementsByTagName('channel')[0];
    if (!channel) return null;
    var rows = doc.getElementsByTagName(atom ? 'entry' : 'item'), result = [], seen = {};
    for (var i = 0; i < rows.length && result.length < 20; i++) {
      var row = rows[i], link = field(row, 'link'), text = title(row);
      if (atom) {
        for (var child = row.firstChild; child; child = child.nextSibling) {
          if (child.localName === 'link' && (child.getAttribute('rel') || 'alternate') === 'alternate') {
            link = child.getAttribute('href') || '';
            break;
          }
        }
      }
      link = safeLink(link);
      if (!text || !link || seen[link]) continue;
      seen[link] = true;
      var time = Date.parse(field(row, 'pubDate') || field(row, 'published') ||
        field(row, 'updated') || field(row, 'date'));
      result.push({ title: text, link: link, time: isFinite(time) ? time : 0 });
    }
    if (!result.length) return null;
    return {
      name: title(channel) || address.split('/')[2],
      rows: result.sort(function (a, b) { return b.time - a.time; })
    };
  }

  function settings() {
    show('rss', T('Haber kaynağı'),
      '<form novalidate><label for="rss-url">' + T('RSS veya Atom adresi') + '</label>' +
      '<input class="field" id="rss-url" type="url" maxlength="2048" placeholder="https://example.org/feed.xml" ' +
      'autocorrect="off" autocapitalize="none" autocomplete="off" spellcheck="false" value="' + escapeText(url) + '">' +
      '<p class="hint">' + T('Herkese açık bir HTTPS adresi gir. Adres bu tarayıcıda saklanır ve akışı almak için SmartDesk sunucusuna gönderilir. Gizli bağlantı kullanma.') + '</p>' +
      '<p class="hint" id="rss-status" role="status"></p><div class="actions">' +
      (url ? '<button type="button" class="danger" data-act="news-clear">' + T('Kaynağı kaldır') + '</button>' : '') +
      '<button class="primary" id="rss-save">' + T('Kaydet') + '</button></div></form>', 'rss-url');
  }
  function restartRotation() { advanceAt = Date.now() + 10000; }
  function card() {
    restartRotation();
    var story = items[index];
    var configure = button('news-settings', 'sliders', T('Haber kaynağını düzenle'), 0);
    var reload = button('news-refresh', 'reload', T('Haberleri yenile'), 0, !!request);
    var out = '<div class="news-label"><h2 class="title">' + svg('news', 22) + T('Haberler') + '</h2>' +
      '<small>' + escapeText(source || 'RSS / Atom') + '</small></div>';
    if (!url) return out + '<p class="news-message">' + T('Takip etmek istediğin haber akışını ekle.') + '</p>' +
      '<div class="news-actions"><button class="primary" data-act="news-settings">' + T('Kaynak ekle') + '</button></div>';
    out += configure;
    if (!story) return out + '<p class="news-message" role="status">' +
      (failed && !request ? T('Akış alınamadı. Adresi ve bağlantını kontrol et.') : T('Haberler yükleniyor…')) +
      '</p><div class="news-actions">' + reload + '</div>';
    if (items.length > 1) out += button('news-rotate', paused ? 'play' : 'pause',
      paused ? T('Otomatik geçişi başlat') : T('Otomatik geçişi duraklat'), 0);
    var target = ' href="' + escapeText(story.link) + '" target="_blank" rel="noopener noreferrer"';
    return out + '<a class="news-story"' + target + '><span class="news-meta">' +
      (story.time ? measureTime(story.time) : T('Tarih belirtilmedi')) +
      (request ? ' ' + T('· Yenileniyor…') : failed ? ' ' + T('· Güncellenemedi') : '') +
      '</span><strong>' + escapeText(story.title) + '</strong></a>' +
      '<div class="news-actions"><a class="primary"' + target + '>' + T('Detay') + svg('external', 16) + '</a>' +
      '<div class="news-controls">' + button('news-step', 'left', T('Önceki haber'), -1, items.length < 2) +
      '<span class="count">' + (index + 1) + ' / ' + items.length + '</span>' +
      button('news-step', 'right', T('Sonraki haber'), 1, items.length < 2) + '</div>' + reload + '</div>';
  }
  function refresh() {
    var node = el('card-news');
    if (node) node.innerHTML = card();
  }
  function cancel() {
    var old = request;
    request = null;
    if (old) old.abort();
  }
  function sync(input) {
    if (!input && (!url || request || !el('card-news') || !el('overlay').hidden)) return;
    cancel();
    var address = input ? feedAddress(input.value.trim()) : url;
    if (input) {
      if (!address) {
        el('rss-status').textContent = T('Geçerli bir HTTPS akış adresi gir.');
        input.focus();
        return;
      }
      el('rss-save').disabled = true;
      el('rss-status').textContent = T('Akış kontrol ediliyor…');
    }
    var xhr = request = new XMLHttpRequest();
    refresh();
    xhr.open('POST', '/api/news', true);
    xhr.setRequestHeader('X-SmartDesk', 'rss');
    xhr.timeout = 9500;
    xhr.onloadend = function () {
      if (request !== xhr) return;
      request = null;
      if (input && (el('overlay').hidden || input !== el('rss-url'))) return refresh();
      var feed;
      try {
        if (xhr.status === 200) feed = parse(xhr.responseText, address);
      } catch (e) { /* Keep the last working source. */ }
      if (input) {
        el('rss-save').disabled = false;
        if (!feed || address !== feedAddress(input.value.trim())) {
          el('rss-status').textContent = !feed ? T('Akış okunamadı. Doğrudan RSS veya Atom bağlantısını kontrol et.') :
            T('Adres değişti. Tekrar kaydet.');
          return refresh();
        }
        try { localStorage.setItem(key, address); }
        catch (e) {
          el('rss-status').textContent = T('Tarayıcı adresi kaydedemedi.');
          return refresh();
        }
        url = address;
        paused = false;
        close();
      }
      failed = !feed;
      retry = Date.now() + (failed ? 2 : 10) * 60000;
      if (feed) {
        var current = !input && items[index];
        source = feed.name;
        items = feed.rows;
        index = 0;
        if (current) items.forEach(function (item, i) { if (item.link === current.link) index = i; });
      }
      refresh();
    };
    xhr.send(address);
  }
  function action(name, value) {
    if (name === 'news-settings') return settings();
    if (name === 'news-clear') {
      try { localStorage.removeItem(key); }
      catch (e) { el('rss-status').textContent = T('Adres kaldırılamadı.'); return; }
      cancel();
      url = source = '';
      items = [];
      index = 0;
      failed = paused = false;
      close();
      return refresh();
    }
    if (name === 'news-refresh') return sync();
    if (name === 'news-rotate') {
      paused = !paused;
      return refresh();
    }
    if (name === 'news-step' && items.length && el('card-news')) {
      index = (index + value + items.length) % items.length;
      var node = el('card-news');
      var focus = document.activeElement;
      var keep = node.contains(focus) && focus.getAttribute('data-act') === 'news-step';
      refresh();
      if (keep) node.querySelector('[data-act="news-step"][data-val="' + value + '"]').focus();
      var slide = node.querySelector('.news-story');
      slide.classList.add(value > 0 ? 'news-forward' : 'news-backward');
    }
  }
  function cancelSwipe() {
    if (!swipe) return;
    swipe.slide.style.webkitTransform = swipe.slide.style.transform = '';
    swipe = null;
    restartRotation();
  }
  function startSwipe(e) {
    if (e.touches.length !== 1 || items.length < 2) return cancelSwipe();
    var target = e.target;
    while (target && target !== e.currentTarget) {
      if (target.tagName === 'BUTTON' || target.classList.contains('news-actions')) return;
      if (target.id === 'card-news') {
        var slide = target.querySelector('.news-story');
        if (slide) swipe = { slide: slide, x: e.touches[0].clientX, y: e.touches[0].clientY };
        return;
      }
      target = target.parentNode;
    }
  }
  function moveSwipe(e) {
    if (!swipe) return;
    if (e.touches.length !== 1 || document.body.classList.contains('dragging')) return cancelSwipe();
    var dx = e.touches[0].clientX - swipe.x;
    var dy = e.touches[0].clientY - swipe.y;
    if (!swipe.horizontal) {
      if (Math.abs(dx) + Math.abs(dy) < 8) return;
      if (Math.abs(dx) <= Math.abs(dy) * 1.25) return cancelSwipe();
      swipe.horizontal = true;
    }
    e.preventDefault();
    var shift = Math.max(-72, Math.min(72, dx * 0.45));
    swipe.slide.style.webkitTransform = swipe.slide.style.transform = 'translate3d(' + shift + 'px,0,0)';
  }
  function endSwipe(e) {
    if (!swipe) return;
    var dx = e.changedTouches[0].clientX - swipe.x;
    var horizontal = swipe.horizontal;
    cancelSwipe();
    if (!horizontal) return;
    e.preventDefault();
    if (Math.abs(dx) >= 38) action('news-step', dx < 0 ? 1 : -1);
  }
  var root = el('cards');
  root.addEventListener('touchstart', startSwipe, false);
  root.addEventListener('touchmove', moveSwipe, false);
  root.addEventListener('touchend', endSwipe, false);
  root.addEventListener('touchcancel', cancelSwipe, false);
  document.addEventListener('visibilitychange', function () {
    cancelSwipe();
    restartRotation();
  });
  window.addEventListener('online', function () { sync(); });
  return {
    card: card, action: action, save: function () { sync(el('rss-url')); },
    tick: function () {
      if (!url || document.hidden || swipe || !el('overlay').hidden ||
          document.body.classList.contains('dragging')) return;
      if (Date.now() >= retry) sync();
      if (!paused && !request && items.length > 1 && Date.now() >= advanceAt &&
          !el('card-news').querySelector('a:focus')) action('news-step', 1);
    }
  };
};
