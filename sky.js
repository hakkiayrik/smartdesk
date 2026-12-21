/* Shared forecast, dashboard colours and weather artwork for Pendik. */
(function (root) {
  'use strict';
  var url =
    'https://api.open-meteo.com/v1/forecast?latitude=40.88&longitude=29.26' +
    '&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,is_day,wind_speed_10m' +
    '&daily=sunrise,sunset,weather_code,temperature_2m_min,temperature_2m_max,precipitation_probability_max' +
    '&forecast_days=7&timezone=Europe%2FIstanbul&timeformat=unixtime';

  // Base gradient and two soft pools of colour, with separate daylight and night tones.
  var dayColours = {
    clear: ['#85c8ff', '#cdeefe', '#fff0c2', '#9ce8f3'],
    partly: ['#9abfee', '#e3ebff', '#ffecd4', '#9ce1ef'],
    cloudy: ['#a4bce4', '#e0e3fa', '#e9dbff', '#99d4e3'],
    fog: ['#abc2cb', '#e5edf1', '#fff5e3', '#c3d2df'],
    rain: ['#85bccb', '#d3e8f2', '#afe6dc', '#9bb4e7'],
    snow: ['#b4d2ef', '#ebf6ff', '#fcffff', '#c7c9fa'],
    storm: ['#a49bd4', '#dad8ef', '#d6b7df', '#91b3da'],
    neutral: ['#a5c6f3', '#e4e8ff', '#f4dffd', '#a5dfed']
  };
  var nightColours = {
    clear: ['#081738', '#101b39', '#2b438b', '#07527a'],
    partly: ['#101735', '#0e182f', '#3e407e', '#145273'],
    cloudy: ['#101a35', '#0a1329', '#46467e', '#174865'],
    fog: ['#17283b', '#101b29', '#455772', '#285362'],
    rain: ['#081d31', '#081425', '#175976', '#15524f'],
    snow: ['#142345', '#0e1733', '#425c94', '#266276'],
    storm: ['#1e143d', '#0e1128', '#663473', '#30326b'],
    neutral: ['#101a35', '#0b1028', '#45377c', '#164765']
  };
  // The default keeps the weather palette. Other choices tint the two glows
  // as conditions change without losing the selected hue.
  var nightThemes = {
    default: { label: 'Varsayılan', swatch: ['#8c74de', '#3465ac', '#4cb5ba'] },
    blue: { label: 'Gece mavisi', colors: ['#081938','#050d21','#154e92','#114675'], accent: '#99cfff', panel: '#162d4b' },
    violet: { label: 'Mor', colors: ['#210f39','#110d26','#5c338c','#3d2875'], accent: '#d2abff', panel: '#30234a' },
    emerald: { label: 'Zümrüt', colors: ['#042727','#041618','#075d4d','#124d56'], accent: '#78e6c1', panel: '#153833' },
    wine: { label: 'Bordo', colors: ['#310f22','#180c1a','#792543','#56203f'], accent: '#ffa7bd', panel: '#442135' },
    graphite: { label: 'Grafit', colors: ['#191b21','#090b0e','#414751','#303640'], accent: '#dee3ed', panel: '#292d35' }
  };
  function weatherKind(code) {
    if (code >= 95) return 'storm';
    if ((code >= 71 && code <= 77) || code === 85 || code === 86) return 'snow';
    if (code >= 51) return 'rain';
    if (code === 45 || code === 48) return 'fog';
    if (code === 3) return 'cloudy';
    if (code === 1 || code === 2) return 'partly';
    return code === 0 ? 'clear' : 'neutral';
  }
  // The board shows one weather widget at a time. Keep all paint servers local
  // to its SVG so the artwork also works in the offline dashboard.
  function gradient(name, top, bottom) {
    return '<linearGradient id="wx-' + name + '" x2="30%" y2="100%">' +
      '<stop stop-color="' + top + '"/><stop offset="1" stop-color="' + bottom + '"/></linearGradient>';
  }
  function luminary(day) {
    if (!day) {
      return '<g class="wx-moon"><path fill="url(#wx-light)" d="M4-30A31 31 0 1 0 31 10Q-6 16 4-30Z"/>' +
        '<path class="wx-stars" fill="#ffe39b" d="M23-30q1 10 9 11-8 1-9 11-1-10-9-11 8-1 9-11Z' +
        'M-31-32q1 6 6 7-5 1-6 7-1-6-6-7 5-1 6-7ZM36-3l3 4-3 4-3-4Z"/></g>';
    }
    var rays = '';
    for (var i = 0; i < 12; i++) {
      rays += '<path transform="rotate(' + i * 30 + ')" d="M0-35V-44"/>';
    }
    return '<g class="wx-rays" stroke="#ffb72e" stroke-width="5" stroke-linecap="round">' +
      rays + '</g><circle r="26" fill="url(#wx-light)"/>';
  }
  function cloud(position, back) {
    return '<g transform="' + position + '"><path class="' + (back ? 'wx-back' : 'wx-cloud') +
      '" fill="url(#wx-' + (back ? 'shade' : 'vapor') + ')" stroke="#fff" stroke-opacity=".36" ' +
      'd="M20 54a18 18 0 0 1-1-36A26 26 0 0 1 69 21a17 17 0 1 1 5 33Z"/></g>';
  }
  function precipitation(kind, code) {
    var snow = kind === 'snow', storm = kind === 'storm', drizzle = code < 60;
    var count = storm || drizzle ? 4 : code === 65 || code === 67 || code === 82 ? 8 : 6;
    var drops = '';
    for (var i = 0; i < count; i++) {
      var x = storm ? [29, 42, 80, 93][i] : Math.round(30 + i * 60 / (count - 1));
      var delay = i * (snow ? 1.17 : 0.37);
      drops += '<g transform="translate(' + x + ' ' + (79 + 6 * (i % 2)) + ')">' +
        '<g class="' + (snow ? 'wx-flake' : 'wx-drop') + '" style="animation-delay:-' + delay.toFixed(2) + 's">' +
        (snow ? '<path d="M0-5V5M-4-2.5l8 5m-8 0 8-5" stroke="#89ddff" stroke-width="2.6"/>' :
          '<path d="' + (drizzle ? 'M1-2l-1 4' : 'M2-5l-4 10') + '" stroke="#45bdff" stroke-width="4"/>') +
        '</g></g>';
    }
    if (storm) drops += '<path class="wx-bolt" fill="#ffca36" d="M59 60h16L63 78h11l-24 28 6-21H45Z"/>';
    return '<g stroke-linecap="round">' + drops + '</g>';
  }
  function illustration(weather) {
    var code = weather.weather_code, kind = weatherKind(code), day = weather.is_day === 1;
    if (kind === 'neutral') return '';
    var layers = '', paints = '';
    if (kind === 'clear' || kind === 'partly') {
      paints += day ? gradient('light', '#ffed77', '#ff9418') : gradient('light', '#fffde5', '#ffcf67');
      var position = kind === 'clear' ? 'translate(60 56)' : 'translate(41 40) scale(.78)';
      layers += '<g transform="' + position + '">' + luminary(day) + '</g>';
    }
    if (kind !== 'clear') {
      paints += gradient('vapor', '#ffffff', kind === 'storm' ? '#8396c9' : '#aecff4');
      if (kind === 'cloudy') {
        paints += gradient('shade', '#dae8ff', '#769ac4');
        layers += cloud('translate(9 17) scale(.81)', true);
      }
      if (kind === 'fog') {
        layers += '<g class="wx-mist" fill="none" stroke="#a5c8ec" stroke-width="6" stroke-linecap="round">' +
          '<path class="wx-back" d="M18 74H78M38 96H88"/><path class="wx-cloud" d="M32 85H101"/></g>';
      } else if (kind === 'rain' || kind === 'snow' || kind === 'storm') {
        layers += precipitation(kind, code);
      }
      layers += cloud(kind === 'partly' || kind === 'cloudy' ? 'translate(27 41) scale(.92)' : 'translate(14 10)', false);
    }
    return '<svg class="wx-scene wx-' + kind + '" aria-hidden="true" focusable="false" viewBox="0 0 120 112">' +
      '<defs>' + paints + '</defs>' + layers + '</svg>';
  }
  function solarMinutes(timestamp, daily) {
    var midnight = Math.floor((timestamp + 10800) / 86400) * 86400 - 10800;
    if (daily && Array.isArray(daily.sunrise) && Array.isArray(daily.sunset)) {
      for (var i = 0; i < daily.sunrise.length; i++) {
        var rise = (daily.sunrise[i] - midnight) / 60,
          set = (daily.sunset[i] - midnight) / 60;
        if (rise > 0 && rise < 720 && set > 720 && set < 1440) return [rise, set];
      }
    }
    // Seasonal approximation for Pendik after the cached week runs out.
    var date = new Date((midnight + 10800) * 1000);
    var day = (date.getTime() - Date.UTC(date.getUTCFullYear(), 0, 1)) / 86400000;
    var dayOffset = 90 * Math.cos(((day - 171) * 2 * Math.PI) / 365.25);
    return [420 - dayOffset, 1150 + dayOffset];
  }
  function channels(hex) {
    var n = parseInt(hex.slice(1), 16);
    return [n >> 16, (n >> 8) & 255, n & 255].join(',');
  }
  function glow(position, hex) {
    var rgb = channels(hex);
    return (
      'radial-gradient(ellipse 72% 82% at ' +
      position +
      ', rgba(' +
      rgb +
      ',0.94), rgba(' +
      rgb +
      ',0) 92%)'
    );
  }
  function mix(a, b) {
    var source = channels(a).split(','), tint = channels(b).split(',');
    return '#' + source.map(function (c, i) {
      return ('0' + Math.round(c * 0.8 + tint[i] * 0.2).toString(16)).slice(-2);
    }).join('');
  }
  function palette(timestamp, weather, daily, mode, tint) {
    var fresh = weather && Math.abs(timestamp - weather.time) <= 5400;
    var kind = fresh ? weatherKind(weather.weather_code) : 'neutral';
    var minutes = Math.floor((timestamp + 10800) / 60) % 1440;
    var sun = solarMinutes(timestamp, daily);
    var day = minutes >= Math.floor(sun[0]) && minutes < Math.floor(sun[1]);
    if (mode === 'light' || mode === 'dark') day = mode === 'light';
    var colors = (day ? dayColours : nightColours)[kind];
    var custom = !day && Object.prototype.hasOwnProperty.call(nightThemes, tint) && nightThemes[tint].colors;
    if (custom) colors = fresh ? custom.map(function (c, i) { return mix(c, nightColours[kind][i]); }) : custom;
    return {
      mode: day ? 'light' : 'dark',
      chrome: colors[0],
      clockTint: 'rgba(' + channels(colors[2]) + ',0.24)',
      sky:
        glow('94% 3%', colors[2]) +
        ',' +
        glow('4% 93%', colors[3]) +
        ',linear-gradient(145deg,' +
        colors[0] +
        ',' +
        colors[1] +
        ' 85%)'
    };
  }
  var sky = { url: url, nightThemes: nightThemes, palette: palette, illustration: illustration };
  if (typeof module !== 'undefined' && module.exports) module.exports = sky;
  else root.SmartSky = sky;
})(this);
