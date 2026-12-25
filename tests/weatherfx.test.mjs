// Unit tests for weatherfx.js (the weather effects over the 3D view; run like offline.test.mjs, see there).
import test from 'node:test';
import assert from 'node:assert/strict';

const F = await import(`${process.env.STATIC_DIR || '/tmp/static'}/weatherfx.js`);

test('the choice: the address wins, then what the browser keeps, else the default', () => {
  assert.equal(F.pick(F.LEVELS, 'light', 'off', 'auto'), 'light');
  assert.equal(F.pick(F.LEVELS, null, 'off', 'auto'), 'off');
  assert.equal(F.pick(F.LEVELS, 'nonsense', 'old', 'auto'), 'auto');
});

test('the level: automatic goes by the device, a choice counts as it is', () => {
  assert.equal(F.levelFor('auto'), 'full');
  assert.equal(F.levelFor('auto', { low: true }), 'light');
  assert.equal(F.levelFor('auto', { fast: true }), 'simple');
  assert.equal(F.levelFor('auto', { calm: true }), 'simple');
  assert.equal(F.levelFor('auto', { weak: 1 }), 'light');
  assert.equal(F.levelFor('auto', { low: true, weak: 1 }), 'simple');
  assert.equal(F.levelFor('auto', { low: true, weak: 5 }), 'simple');
  assert.equal(F.levelFor('full', { low: true, fast: true, weak: 2 }), 'full');
  assert.equal(F.levelFor('full', { gl: false }), 'simple');
  assert.equal(F.levelFor('off', { gl: false }), 'off');
});

test('too slow: only after enough frames, by the middle one', () => {
  const gaps = (ms, n = F.SLOW_FRAMES) => Array(n).fill(ms);
  assert.equal(F.tooSlow(gaps(90, 20), 'full'), null);
  assert.equal(F.tooSlow(gaps(16), 'full'), false);
  assert.equal(F.tooSlow(gaps(45), 'full'), true);
  assert.equal(F.tooSlow(gaps(45), 'light'), false);
  assert.equal(F.tooSlow([...gaps(16, 100), ...gaps(300, 20)], 'full'), false);   // a few hiccups do not count
});

test('the wind in m/s from every unit of Home Assistant', () => {
  const near = (wx, v) => assert.ok(Math.abs(F.windMs(wx) - v) < 0.05, `${JSON.stringify(wx)}: ${F.windMs(wx)}`);
  near({ w: 36, wu: 'km/h' }, 10); near({ w: 10, wu: 'm/s' }, 10); near({ w: 10, wu: 'mph' }, 4.47); near({ w: 6, wu: 'Beaufort' }, 12.29); near({ w: 36 }, 10);
  for (const wx of [null, {}, { w: null }, { w: NaN }, { w: -3 }, { w: '12' }]) assert.equal(F.windMs(wx), 0);
});

test('what there is to see: by the state, leaves from Beaufort 6, no sun at night', () => {
  const on = (...a) => Object.entries(F.showFor(...a)).filter(([, v]) => v > 0).map(([k]) => k).join();
  assert.equal(on('pouring', 2, 30), 'rain');
  assert.equal(on('pouring', 12, 30), 'rain,leaves');
  assert.equal(on('cloudy', 12, 30), 'leaves');
  assert.equal(on('cloudy', 5, 30), '');
  assert.equal(on('snowy', 20, 30), 'snow');
  assert.equal(on('snowy-rainy', 0, 30), 'rain,snow');
  assert.equal(on('lightning-rainy', 0, 30), 'rain,flash');
  assert.equal(on('hail', 0, 30), 'rain,hail');
  assert.equal(on('sunny', 0, 30), 'sun');
  assert.equal(on('sunny', 0, -10), '');
  for (const s of ['', undefined, 'unavailable']) assert.equal(on(s, 30, 30), '', String(s));
  assert.ok(F.showFor('pouring').rain > F.showFor('rainy').rain);
});

test('the sun stands where it really is: it moves across the sky as the house is turned, and is gone behind the camera', () => {
  const at = (az, heading, elev = 30, pitch = 30) => F.sunView({ az, elev }, { heading, pitch });
  assert.equal(at(180, 180).x, 50); assert.equal(at(180, 180).show, 1); assert.equal(at(180, 180).warm, 0);
  assert.ok(at(200, 180).x > 60); assert.ok(at(160, 180).x < 40);             // looking south the west is on the right
  assert.ok(at(180, 200).x < 40);                                            // the camera turns to the right: the sun goes to the left
  assert.equal(at(10, 350).x, at(30, 10).x); assert.equal(at(10, 730).x, 50);  // over north, and a heading that kept counting
  assert.equal(at(180, 0).show, 0); assert.equal(at(180, 0).warm, 1);          // behind the camera: only its light
  let was = at(180, 0).show;
  for (let h = 0; h <= 180; h++) { const s = at(180, h).show; assert.ok(s >= was && s - was < 0.06, `jumps at ${h}`); was = s; }
});

test('the sun: higher at noon, on the horizon where it really is, gone seen from above', () => {
  const y = (elev, pitch) => F.sunView({ az: 180, elev }, { heading: 180, pitch }).y;
  assert.ok(y(60, 30) < y(5, 30)); assert.ok(y(60, 30) > 5 && y(5, 30) < 30);  // always in the picture although the camera looks down
  assert.ok(y(2, 2) > 40 && y(2, 2) < 50);                                    // seen level, just before sunset: right over the horizon
  const above = F.sunView({ az: 180, elev: 30 }, { heading: 180, pitch: 85 });
  assert.equal(above.show, 0); assert.ok(above.y < y(30, 30));
  for (let p = 0; p <= 90; p++) for (const e of [-2, 0, 30, 60, 89]) assert.ok(Number.isFinite(y(e, p)) && y(e, p) < 60, `${e} ${p}`);
});

test('the sun is a layer of the sky moved by variables, orange near the horizon', () => {
  const css = F.sunLayer(40, 19);
  assert.match(css, /^radial-gradient\(circle at var\(--sun-x, -999px\)/); assert.ok(css.includes('var(--sun-a, 0)') && css.includes('19px'));
  assert.equal(css.split('(').length, css.split(')').length);
  assert.equal(F.sunColour(40), '255,252,240'); assert.equal(F.sunColour(0), '255,204,140');
});

test('leaves by the season, half a year later in the south', () => {
  assert.deepEqual(F.leafColours(9), F.leafColours(3, true));
  assert.notDeepEqual(F.leafColours(9), F.leafColours(3));
  for (let m = 0; m < 12; m++) assert.equal(F.leafColours(m).flat().length, 9);
});

test('lightning never flickers: one rise and one fall, seconds apart', () => {
  let turns = 0;
  for (let s = 0.01, up = true; s < 1.4; s += 0.01) { const rising = F.flashAt(s) > F.flashAt(s - 0.01); if (rising !== up) { turns++; up = rising; } }
  assert.equal(turns, 1); assert.equal(F.flashAt(2), 0); assert.equal(F.flashAt(-1), 0);
  assert.ok(F.flashGap(0) >= 7);
});

test('rain slants with the wind, but never lies flat', () => {
  assert.equal(F.drift(0), 0); assert.ok(F.drift(5) < F.drift(15)); assert.ok(F.drift(200) <= 7);
});

const PANE = { w: 1200, h: 800, rain: 1, more: 1, wind: 0, max: 350 };
const run = (glass, s, o = PANE) => { for (let i = 0; i < s * 60; i++) glass.step(1 / 60, o); return glass; };

test('drops on the glass: they land, keep to their number and their size', () => {
  const g = run(new F.Glass(), 20);
  assert.ok(g.drops.length > 80 && g.drops.length <= PANE.max * 1.2, String(g.drops.length));
  assert.ok(g.drops.every((d) => d.r > 0 && d.r <= F.BIGGEST && Number.isFinite(d.x + d.y + d.v)));
  assert.ok(g.drops.some((d) => d.hit > 0), 'also a full pane gets new ones');
});

test('a small drop sticks, a heavy one runs down and leaves small ones behind', () => {
  const dry = { ...PANE, rain: 0 }, g = new F.Glass();
  const small = g.land(300, 100, 3), big = g.land(600, 100, F.BIGGEST);
  run(g, 3, dry);
  assert.equal(small.y, 100);
  assert.ok(big.y > 150, String(big.y));
  assert.ok(g.drops.some((d) => d !== big && d !== small && d.y < big.y && d.r < big.r));
});

test('drops that touch become one, with the water of both', () => {
  const g = new F.Glass(), a = g.land(100, 100, 3);
  assert.equal(g.land(102, 100, 4), a); assert.equal(g.drops.length, 1); assert.equal(a.r, 5);
});

test('after the rain the glass dries', () => {
  const g = run(new F.Glass(), 10);
  run(g, 150, { ...PANE, rain: 0 });
  assert.equal(g.drops.length, 0);
});
