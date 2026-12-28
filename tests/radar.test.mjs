// Unit tests for radar.js (run like offline.test.mjs, see there)
import test from 'node:test';
import assert from 'node:assert/strict';

const R = await import(`${process.env.STATIC_DIR || '/tmp/static'}/radar.js`);
const near = (p, x, z) => assert.ok(Math.hypot(p.x - x, p.z - z) < 1e-9, `${JSON.stringify(p)} is not ${x} / ${z}`);
const st = (x, y, unit = 'mm') => ({ 'sensor.x': { state: String(x), unit }, 'sensor.y': { state: String(y), unit } });
const dev = { type: 'radar', x: 5, z: 3, rot: 0, targets: [{ x: 'sensor.x', y: 'sensor.y' }] };

test('straight ahead follows the turn of the sensor, like the cone of a camera', () => {
  near(R.toPlan(dev, 0, 2), 5, 5);
  near(R.toPlan({ ...dev, rot: 90 }, 0, 2), 7, 3);
  near(R.toPlan({ ...dev, rot: 180 }, 0, 2), 5, 1);
  near(R.toPlan({ ...dev, rot: 270 }, 0, 2), 3, 3);
});
test('sideways: at a right angle to ahead, the other side when swapped', () => {
  near(R.toPlan(dev, 1, 2), 6, 5);
  near(R.toPlan({ ...dev, radarSwap: true }, 1, 2), 4, 5);
  near(R.toPlan({ ...dev, rot: 90 }, 1, 2), 7, 2);
  near(R.toPlan({ ...dev, rot: 90, radarSwap: true }, 1, 2), 7, 4);
});
test('units: mm, cm, m, inches, feet; none counts as mm', () => {
  near(R.radarTargets(dev, st(500, 2000))[0], 5.5, 5);
  near(R.radarTargets(dev, st(50, 200, 'cm'))[0], 5.5, 5);
  near(R.radarTargets(dev, st(0.5, 2, 'm'))[0], 5.5, 5);
  near(R.radarTargets(dev, st(10, 100, 'in'))[0], 5.254, 5.54);
  near(R.radarTargets(dev, st(1, 5, 'ft'))[0], 5.3048, 4.524);
  near(R.radarTargets(dev, st(500, 2000, null))[0], 5.5, 5);
});
test('nobody: 0 / 0, unavailable, unknown, missing, out of range; one axis at 0 is somebody', () => {
  for (const s of [st(0, 0), st('unavailable', 'unavailable'), st(500, 'unknown'), {}, st(0, 6500)]) assert.deepEqual(R.radarTargets(dev, s), []);
  assert.equal(R.radarTargets(dev, st(0, 1000)).length, 1);
  assert.equal(R.radarTargets({ ...dev, range: 8 }, st(0, 6500)).length, 1);
  assert.deepEqual(R.radarTargets({ ...dev, type: 'sensor' }, st(0, 1000)), []);
  assert.deepEqual(R.radarTargets({ type: 'radar', x: 0, z: 0 }, {}), []);
});
test('a target keeps its number when the one before it is gone', () => {
  const d = { ...dev, targets: [{ x: 'sensor.a', y: 'sensor.b' }, dev.targets[0]] };
  assert.deepEqual(R.radarTargets(d, st(0, 1000)).map((p) => p.i), [1]);
});
const ids = [1, 2, 3].flatMap((n) => ['x', 'y'].map((k) => `sensor.esp32_test_target_${n}_${k}`));
const has = (list) => (e) => list.includes(e);
test('the first X finds the other entities by name, never those of another sensor', () => {
  assert.deepEqual(R.guessTargets(ids[0], has(ids)), [{ x: ids[0], y: ids[1] }, { x: ids[2], y: ids[3] }, { x: ids[4], y: ids[5] }]);
  assert.deepEqual(R.guessTargets(ids[0], has(ids.slice(0, 3))), [{ x: ids[0], y: ids[1] }]);
  assert.deepEqual(R.guessTargets('sensor.radar1_x', has(['sensor.radar1_y', 'sensor.radar2_x', 'sensor.radar2_y'])), [{ x: 'sensor.radar1_x', y: 'sensor.radar1_y' }]);
  assert.deepEqual(R.guessTargets('sensor.links', has([])), [{ x: 'sensor.links', y: '' }]);
});
test('setting one entity by hand leaves the others; empty pairs at the end go', () => {
  const all = R.setTarget(undefined, 0, 'x', ids[0], has(ids));
  assert.equal(all.length, 3);
  assert.deepEqual(R.setTarget(all, 0, 'x', 'sensor.other', has(ids))[0], { x: 'sensor.other', y: ids[1] });
  const two = ['sensor.b_target_1_x', 'sensor.b_target_1_y'];                                  // another sensor: nothing of the old one stays
  assert.deepEqual(R.setTarget(all, 0, 'x', two[0], has([...ids, ...two])), [{ x: two[0], y: two[1] }]);
  assert.deepEqual(R.setTarget(all, 0, 'x', '', has(ids))[0], { x: '', y: ids[1] });
  assert.equal(R.setTarget(R.setTarget(all, 2, 'x', '', has(ids)), 2, 'y', '', has(ids)).length, 2);
  assert.deepEqual(R.setTarget([{ x: '', y: 'sensor.b' }], 0, 'y', '', has(ids)), []);
});

test('settle: a few cm are no move, a step is, coming and going at once', () => {
  const a = { x: 1, z: 1 }, near = { x: 1.1, z: 1.1 }, far = { x: 1.12, z: 1.12 };
  assert.equal(R.settle(a, near), a);
  assert.equal(R.settle(a, far), far);
  assert.equal(R.settle(null, a), a);
  assert.equal(R.settle(a, null), null);
});

test('waits: a figure whose target is gone stays a moment, unless that person only got another number', () => {
  const a = { x: 1, z: 1 };
  assert.equal(R.waits(a, []), true);
  assert.equal(R.waits(a, [{ x: 3, z: 1 }]), true);
  assert.equal(R.waits(a, [{ x: 1.2, z: 1 }]), false);
  assert.equal(R.waits(null, []), false);
});
