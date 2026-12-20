const test = require('node:test');
const assert = require('node:assert/strict');
const sky = require('./sky.js');
test('dark colors preserve daylight and default weather behavior', () => {
  const noon = Date.parse('2026-06-01T09:00:00Z') / 1000;
  const night = noon + 43200;
  const weather = { time: night, weather_code: 95 };
  const daylight = sky.palette(noon, null, null, 'auto');
  assert.equal(daylight.mode, 'light');
  const fallback = sky.palette(night, weather, null, 'auto');
  assert.deepEqual(sky.palette(night, weather, null, 'auto', 'default'), fallback);
  assert.deepEqual(sky.palette(night, weather, null, 'auto', '__proto__'), fallback);
  const backgrounds = new Set();
  for (const id of Object.keys(sky.nightThemes)) {
    const result = sky.palette(night, weather, null, 'auto', id);
    assert.equal(result.mode, 'dark');
    assert.deepEqual(sky.palette(noon, null, null, 'auto', id), daylight);
    assert.deepEqual(sky.palette(night, weather, null, 'dark', id), result);
    assert.notEqual(sky.palette(night, null, null, 'auto', id).sky, result.sky);
    backgrounds.add(result.sky);
  }
  assert.equal(backgrounds.size, 6);
});
