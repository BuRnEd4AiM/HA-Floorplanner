// Unit tests for roofover.js (a balcony under the house's roof, #786; run like offline.test.mjs, see there)
import test from 'node:test';
import assert from 'node:assert/strict';

const dir = process.env.STATIC_DIR || '/tmp/static';
const O = await import(`${dir}/roofover.js`);
const S = await import(`${dir}/roofsteps.js`);
const sq = (x0, z0, x1, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
const house = sq(0, 0, 6, 11), gable = { type: 'gable', pitch: 40, overhang: 0.4, ridge: 'x' };

test('only a gable roof reaches over a balcony with its eave', () => {
  assert.ok(O.eaveOver(gable) && O.eaveOver({}) && O.eaveOver(null));
  assert.ok(!O.eaveOver({ type: 'hip' }) && !O.eaveOver({ type: 'shed' }) && !O.eaveOver({ type: 'flat' }));
});

test('the box: across the ridge the house only, along it the balcony too', () => {
  const back = sq(0, 11, 6, 12.5);
  assert.deepEqual(O.roofBoxWith(house, [back], gable), { x0: 0, x1: 6, z0: 0, z1: 11 }, 'Mario: the ridge stays over the middle of the house');
  assert.deepEqual(O.roofBoxWith(house, [back], { ...gable, ridge: 'z' }), { x0: 0, x1: 6, z0: 0, z1: 12.5 }, 'at a gable end: the ridge gets longer');
  assert.deepEqual(O.roofBoxWith(house, [back], { type: 'hip' }), { x0: 0, x1: 6, z0: 0, z1: 12.5 }, 'a hip roof: as before');
  assert.deepEqual(O.roofBoxWith(house, [], gable), { x0: 0, x1: 6, z0: 0, z1: 11 });
  assert.deepEqual(O.roofBoxWith([], [back], gable), { x0: 0, x1: 6, z0: 11, z1: 12.5 }, 'no house: the balcony');
  assert.equal(O.roofBoxWith([], [], gable), null);
});

test('the eave over a balcony as long as the house: one step at 0, the slope there a little flatter, the ridge at its place', () => {
  const bb = { x0: 0, x1: 6, z0: 0, z1: 11 }, r = O.withBalconies(bb, gable, [sq(0.15, 11.15, 5.85, 12.5)]);
  assert.deepEqual(r.steps, [{ side: 1, at: 0, out: 1.5 }], 'less than 30 cm from the gable: to the end of the roof');
  assert.deepEqual(S.sectionsOf(bb, r, 1), [{ a0: 0, a1: 6, out: 1.5 }]);
  assert.deepEqual(S.sectionsOf(bb, r, 0), [{ a0: 0, a1: 6, out: 0 }], 'the front stays as it is');
  assert.equal(gable.steps, undefined, 'the stored roof is not changed');
});

test('a shorter balcony: the eave goes out over it and back in after it; two balconies, both sides', () => {
  const bb = { x0: 0, x1: 12, z0: 0, z1: 9 }, r = { type: 'gable', pitch: 35 };                      // ridge along x (the longer side)
  assert.deepEqual(O.balconySteps(bb, r, [sq(2, 9, 5, 10.2)]), [{ side: 1, at: 2, out: 1.2 }, { side: 1, at: 5, out: 0 }]);
  assert.deepEqual(O.balconySteps(bb, r, [sq(2, 9, 5, 10.2), sq(4, 9, 8, 10)]),
    [{ side: 1, at: 2, out: 1.2 }, { side: 1, at: 5, out: 1 }, { side: 1, at: 8, out: 0 }], 'where they overlap the deeper one');
  assert.deepEqual(O.balconySteps(bb, r, [sq(7, -1, 12, 0)]), [{ side: 0, at: 7, out: 1 }], 'at the front, up to the end');
  assert.deepEqual(O.balconySteps(bb, r, [sq(2, 8, 5, 9.03)]), [], 'hardly past the wall: nothing');
});

test('a side with steps of its own keeps them; not for a hip roof', () => {
  const bb = { x0: 0, x1: 12, z0: 0, z1: 9 }, own = { type: 'gable', steps: [{ side: 1, at: 6, out: 0.5 }] };
  assert.deepEqual(O.balconySteps(bb, own, [sq(2, 9, 5, 10.2), sq(2, -1, 5, 0)]), [{ side: 0, at: 2, out: 1 }, { side: 0, at: 5, out: 0 }]);
  assert.deepEqual(O.withBalconies(bb, own, [sq(2, 9, 5, 10.2)]), own, 'nothing to add: the roof itself');
  assert.deepEqual(O.balconySteps(bb, { type: 'hip' }, [sq(2, 9, 5, 10.2)]), []);
});
