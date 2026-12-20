/* This device can stay in bedside mode while the same board is edited elsewhere. */
window.createStandby = function (ui) {
  'use strict';
  var T = window.SmartLang.text;
  var el = ui.el,
    cards = el('cards'),
    clock = el('station-clock');
  var key = 'smartdesk.station',
    prefs = {},
    sequence = [],
    touch,
    wheelAt = 0,
    wheelSum = 0;
  var active,
    digital,
    current,
    direction = 0;
  try {
    prefs = JSON.parse(localStorage.getItem(key)) || {};
  } catch (e) {}
  active = prefs.active === true;
  digital = prefs.digital === true;
  current = prefs.current || 'calendar';

  function remember() {
    try {
      localStorage.setItem(key, JSON.stringify({ active: active, digital: digital, current: current }));
    } catch (e) {
      el('warning').hidden = false;
    }
  }
  function face() {
    var dial = el('analog');
    function draw(tag, attributes, parent) {
      var node = document.createElementNS('http://www.w3.org/2000/svg', tag);
      Object.keys(attributes).forEach(function (k) {
        node.setAttribute(k, attributes[k]);
      });
      (parent || dial).appendChild(node);
      return node;
    }
    var white = '#f6f6fa',
      amber = '#ff9f0a';
    for (var i = 0; i < 60; i++) {
      var major = i % 5 === 0;
      draw('line', {
        x1: 150,
        y1: 4,
        x2: 150,
        y2: major ? 15 : 12,
        stroke: major ? white : '#606064',
        'stroke-width': major ? 3.3 : 3,
        'stroke-linecap': 'round',
        transform: 'rotate(' + i * 6 + ' 150 150)'
      });
      if (major) {
        var angle = (i * Math.PI) / 30;
        draw('text', {
          x: 150 + 112 * Math.sin(angle),
          y: 150 - 112 * Math.cos(angle) + 11,
          'text-anchor': 'middle',
          fill: white,
          'font-size': 34,
          'font-weight': 600
        }).textContent = String(i / 5 || 12);
      }
    }
    function hand(name, length, width) {
      var group = draw('g', { id: name });
      draw('line', { x1: 150, y1: 150, x2: 150, y2: 132, stroke: white, 'stroke-width': 5 }, group);
      draw(
        'line',
        {
          x1: 150,
          y1: 133,
          x2: 150,
          y2: 150 - length,
          stroke: white,
          'stroke-width': width,
          'stroke-linecap': 'round'
        },
        group
      );
    }
    hand('hour-hand', 82, 10);
    hand('minute-hand', 137, 9);
    draw('circle', { cx: 150, cy: 150, r: 8, fill: white });
    draw('line', { id: 'second-hand', x1: 150, y1: 3, x2: 150, y2: 175, stroke: amber, 'stroke-width': 2 });
    draw('circle', { cx: 150, cy: 150, r: 5.5, fill: amber });
    draw('circle', { cx: 150, cy: 150, r: 3, fill: '#000' });
  }
  // Keep declarations out of conditional blocks for strict-mode ES5 parsers.
  function rotate(id, degrees) {
    el(id).setAttribute('transform', 'rotate(' + degrees + ' 150 150)');
  }
  function update(date, time) {
    if (!active) return;
    var second = date.getUTCSeconds(),
      minute = date.getUTCMinutes() + second / 60;
    var hour = (date.getUTCHours() % 12) + minute / 60;
    if (!digital) {
      rotate('hour-hand', hour * 30);
      rotate('minute-hand', minute * 6);
      rotate('second-hand', second * 6);
    } else {
      var digits = el('station-time');
      if (digits.textContent !== time) {
        digits.textContent = time;
        digits.setAttribute('datetime', time);
        digits.className = time.length > 5 ? 'with-seconds' : '';
      }
      var label = ui.formatted(date);
      if (el('station-date').textContent !== label) el('station-date').textContent = label;
    }
    var title = time.slice(0, 5) + (digital ? ' ' + T('· Analog saate geç') : ' ' + T('· Dijital saate geç'));
    if (clock.getAttribute('aria-label') !== title) clock.setAttribute('aria-label', title);
  }
  function clockStyle() {
    el('analog').style.display = digital ? 'none' : 'block';
    el('digital').hidden = !digital;
  }
  function display(pages) {
    if (active) document.body.classList.add('station');
    else document.body.classList.remove('station');
    if (!active) {
      cards.removeAttribute('style');
      return null;
    }
    el('board').className = '';
    if (!el('analog').firstChild) face();
    clockStyle();
    sequence = [];
    pages.forEach(function (page) {
      page.forEach(function (name) {
        if (sequence.indexOf(name) < 0) sequence.push(name);
      });
    });
    if (!sequence.length) sequence.push('calendar');
    if (sequence.indexOf(current) < 0) current = sequence[0];
    var pos = sequence.indexOf(current);
    var dots = '';
    for (var i = 0; i < sequence.length; i++)
      dots += '<i aria-hidden="true"' + (i === pos ? ' class="selected"' : '') + '></i>';
    el('station-position').innerHTML = dots;
    el('station-position').setAttribute(
      'aria-label',
      ui.names[current] + ' · ' + (pos + 1) + ' / ' + sequence.length
    );
    el('station-steps').hidden = sequence.length < 2;
    return [current];
  }
  function size() {
    var w = window.innerWidth,
      h = window.innerHeight;
    var stacked = w < 640 && w < h;
    var side = Math.floor(stacked ? Math.min(w * 0.84, h * 0.44) : Math.min(w * 0.416, h * 0.82));
    var room = Math.min(stacked ? w * 0.85 : w * 0.42, stacked ? h * 0.45 : h * 0.86);
    var panel = current === 'calendar' ? side : Math.min(room, 600);
    function place(node, width, height, x, y) {
      node.style.width = width + 'px';
      node.style.height = height + 'px';
      node.style.left = Math.round(w * x - width / 2) + 'px';
      node.style.top = Math.round(h * y - height / 2) + 'px';
    }
    place(clock, side, side, stacked ? 0.5 : 0.262, stacked ? 0.256 : 0.5);
    clock.style.fontSize = side + 'px';
    var wide = current === 'calendar' ? panel : Math.max(panel, Math.min(w * (stacked ? 0.85 : 0.43), 530));
    place(cards, wide, panel, stacked ? 0.487 : 0.73, stacked ? 0.742 : 0.5);
    cards.style.fontSize = (current === 'calendar' ? side : Math.min(21, Math.max(15, panel * 0.046))) + 'px';
    cards.className = panel < 280 ? 'tight' : '';
    var month = el('month');
    if (month) {
      var dim = Math.floor(Math.min(month.offsetWidth / 7, month.querySelector('.day').offsetHeight) * 0.85);
      var spans = month.querySelectorAll('.day span');
      for (var i = 0; i < spans.length; i++) spans[i].style.width = spans[i].style.lineHeight = dim + 'px';
    }
    if (direction && cards.firstChild) {
      cards.firstChild.classList.add(direction > 0 ? 'station-rise' : 'station-fall');
      direction = 0;
    }
  }
  function step(delta) {
    if (!active || ui.locked() || sequence.length < 2) return;
    direction = delta;
    current = sequence[(sequence.indexOf(current) + delta + sequence.length) % sequence.length];
    remember();
    ui.render();
  }
  // A long list scrolls normally until the gesture starts at its outer edge.
  function inList(node, dy) {
    while (node && node !== cards) {
      if (node.classList && node.classList.contains('list') && node.scrollHeight > node.clientHeight + 2)
        return dy > 0 ? node.scrollTop + node.clientHeight < node.scrollHeight - 2 : node.scrollTop > 2;
      node = node.parentNode;
    }
    return false;
  }
  cards.addEventListener(
    'touchstart',
    function (e) {
      touch = null;
      if (!active || ui.locked() || e.touches.length !== 1) return;
      touch = { x: e.touches[0].clientX, y: e.touches[0].clientY, target: e.target };
    },
    false
  );
  cards.addEventListener(
    'touchmove',
    function (e) {
      if (!touch) return;
      if (e.touches.length !== 1) {
        touch = null;
        return;
      }
      var dx = e.touches[0].clientX - touch.x,
        dy = touch.y - e.touches[0].clientY;
      if (!touch.vertical) {
        if (Math.abs(dx) + Math.abs(dy) < 8) return;
        if (Math.abs(dy) < Math.abs(dx) * 1.25 || inList(touch.target, dy)) {
          touch = null;
          return;
        }
        touch.vertical = true;
      }
      e.preventDefault();
    },
    false
  );
  cards.addEventListener(
    'touchend',
    function (e) {
      if (!touch) return;
      var dy = touch.y - e.changedTouches[0].clientY,
        vertical = touch.vertical;
      touch = null;
      if (!vertical) return;
      e.preventDefault();
      if (Math.abs(dy) >= 36) step(dy > 0 ? 1 : -1);
    },
    false
  );
  cards.addEventListener('touchcancel', function () {
    touch = null;
  });
  cards.addEventListener(
    'wheel',
    function (e) {
      if (
        !active ||
        ui.locked() ||
        e.ctrlKey ||
        Math.abs(e.deltaX) > Math.abs(e.deltaY) ||
        inList(e.target, e.deltaY)
      )
        return;
      e.preventDefault();
      var now = Date.now();
      if (now - wheelAt > 220) wheelSum = 0;
      wheelAt = now;
      if (wheelSum === null) return;
      wheelSum += e.deltaY * (e.deltaMode ? 30 : 1);
      if (Math.abs(wheelSum) >= 36) {
        step(wheelSum > 0 ? 1 : -1);
        wheelSum = null;
      }
    },
    false
  );
  document.addEventListener('keydown', function (e) {
    if (!active || ui.locked() || (e.keyCode !== 38 && e.keyCode !== 40)) return;
    e.preventDefault();
    step(e.keyCode === 40 ? 1 : -1);
  });
  return {
    active: function () {
      return active;
    },
    display: display,
    size: size,
    update: update,
    step: step,
    enable: function (value) {
      active = value;
      touch = null;
      cards.className = '';
      remember();
    },
    toggle: function () {
      digital = !digital;
      clockStyle();
      remember();
      ui.tick();
    }
  };
};
