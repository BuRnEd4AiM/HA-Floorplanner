// Unit tests for roofedge.js (the thickness at the edge of a roof, the owner 2026-12-01; run like offline.test.mjs, see there)
import test from 'node:test';
import assert from 'node:assert/strict';

const dir = process.env.STATIC_DIR || '/tmp/static';
const E = await import(`${dir}/roofedge.js`);
const near = (a, b, eps = 1e-6) => assert.ok(Math.abs(a - b) < eps, `${a} != ${b}`);
const quad = (p, q, u, v) => [p, q, u, p, u, v];
/** the quads of a band (6 points each) as { y0, y1 (its top at both ends), d (how deep) , xs, zs } */
const quads = (band) => { const out = []; for (let i = 0; i < band.length; i += 6) { const [a, b, , , , d] = band.slice(i, i + 6); out.push({ a, b, deep: a[1] - d[1] }); } return out; };

// a gable roof 10 m long (along x), 6 m deep, ridge at z = 3, 2 m high: two slopes
const gable = [...quad([0, 0, 0], [10, 0, 0], [10, 2, 3], [0, 2, 3]), ...quad([0, 2, 3], [10, 2, 3], [10, 0, 6], [0, 0, 6])];

test('a gable roof: a band under the eaves and the verges, the verges split at the ridge, 20 cm deep', () => {
  const qs = quads(E.edgeBand(gable));
  assert.equal(qs.length, 6, 'two eaves, two verges in two pieces each');
  qs.forEach((q) => near(q.deep, E.EDGE.depth));
  const eaves = qs.filter((q) => q.a[1] === 0 && q.b[1] === 0);
  assert.equal(eaves.length, 2);
  const verges = qs.filter((q) => Math.abs(q.a[0] - q.b[0]) < 1e-9);
  assert.equal(verges.length, 4);
  verges.forEach((q) => { assert.ok([q.a[0], q.b[0]].every((x) => x === 0 || x === 10)); near(Math.max(q.a[1], q.b[1]), 2); near(Math.min(q.a[1], q.b[1]), 0); });
  assert.deepEqual(E.outerRings(gable).length, 1);
});

test('a hole in the slope (under a dormer or a roof window) gets no band, only the outer edge', () => {
  // one slope 10 × 4 cut into a grid round a hole from x 4 to 6, z 1 to 2 (as dormer.js does)
  const xs = [0, 4, 6, 10], zs = [0, 1, 2, 4], y = (z) => z * 0.5, tris = [];
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
    if (i === 1 && j === 1) continue;
    tris.push(...quad([xs[i], y(zs[j]), zs[j]], [xs[i + 1], y(zs[j]), zs[j]], [xs[i + 1], y(zs[j + 1]), zs[j + 1]], [xs[i], y(zs[j + 1]), zs[j + 1]]));
  }
  const qs = quads(E.edgeBand(tris));
  const inHole = qs.filter((q) => [q.a, q.b].every((p) => p[0] >= 4 && p[0] <= 6 && p[2] >= 1 && p[2] <= 2));
  assert.equal(inHole.length, 0, 'nothing round the hole');
  const len = qs.reduce((s, q) => s + Math.hypot(q.b[0] - q.a[0], q.b[2] - q.a[2]), 0);
  near(len, 28, 1e-6);                                            // the outline 10 + 4 + 10 + 4, in pieces at the grid's corners
});

test('pieces that do not meet corner to corner (a T-joint between two parts) leave no band inside the roof', () => {
  // the left half split once across, the right half twice: their corners on x = 5 do not match
  const y = (z) => z * 0.5;
  const P = (x, z) => [x, y(z), z];
  const tris = [...quad(P(0, 0), P(5, 0), P(5, 2), P(0, 2)), ...quad(P(0, 2), P(5, 2), P(5, 4), P(0, 4)),
    ...quad(P(5, 0), P(10, 0), P(10, 1), P(5, 1)), ...quad(P(5, 1), P(10, 1), P(10, 3), P(5, 3)), ...quad(P(5, 3), P(10, 3), P(10, 4), P(5, 4))];
  const qs = quads(E.edgeBand(tris));
  assert.equal(qs.filter((q) => q.a[0] === 5 && q.b[0] === 5).length, 0, 'no band along x = 5');
  const len = qs.reduce((s, q) => s + Math.hypot(q.b[0] - q.a[0], q.b[2] - q.a[2]), 0);
  near(len, 28, 1e-6);
});

test('a flat roof (top 10 cm over its bottom): the band closes its edge; upright faces alone: nothing', () => {
  const flat = [...quad([0, 0.1, 0], [4, 0.1, 0], [4, 0.1, 3], [0, 0.1, 3]), ...quad([0, 0, 0], [0, 0, 3], [4, 0, 3], [4, 0, 0])];
  const qs = quads(E.edgeBand(flat, E.EDGE.flat));
  assert.equal(qs.length, 4);
  qs.forEach((q) => { near(q.a[1], 0.1); near(q.deep, 0.1); });
  assert.deepEqual(E.edgeBand([[0, 0, 0], [1, 0, 0], [1, 1, 0]]), [], 'an upright triangle has no outline from above');
  assert.deepEqual(E.edgeBand([]), []);
  assert.deepEqual(E.edgeBand(gable, 0), [], 'no depth, no band');
});

test('a hip roof: the eaves all round, no band along the hips', () => {
  // a 10 × 6 hip roof, ridge from x 3 to 7 at z 3, 2 m high
  const R = [[3, 2, 3], [7, 2, 3]], c = [[0, 0, 0], [10, 0, 0], [10, 0, 6], [0, 0, 6]];
  const tris = [...quad(c[0], c[1], R[1], R[0]), ...quad(c[2], c[3], R[0], R[1]), c[1], c[2], R[1], c[3], c[0], R[0]];
  const qs = quads(E.edgeBand(tris));
  assert.equal(qs.length, 4);
  qs.forEach((q) => { assert.equal(q.a[1], 0); assert.equal(q.b[1], 0); });
});
