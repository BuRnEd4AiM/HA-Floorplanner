// Unit tests for rooflook.js (the colour and the cover of a roof, #752; run like offline.test.mjs, see there)
import test from 'node:test';
import assert from 'node:assert/strict';

const dir = process.env.STATIC_DIR || '/tmp/static';
const R = await import(`${dir}/rooflook.js`);
const P = await import(`${dir}/patterns.js`);

const HEX = /^#[0-9a-f]{6}$/;
test('nothing set: brick red slopes and dark red dormers, smooth, as always', () => {
  assert.equal(R.roofHex({}), '#a4493b');
  assert.equal(R.dormerHex({}), '#8f3b2f');
  assert.equal(R.roofFinish({}), null);
  assert.equal(R.roofFinish(null), null);
  assert.deepEqual(R.roofLook({ color: 'red', cover: 'straw' }), {});
});

test('the colours to tap: brick red first, dark grey and anthracite among them, every one a colour', () => {
  assert.equal(R.ROOF_COLORS[0][1], R.ROOF_RED);
  const keys = R.ROOF_COLORS.map(([k]) => k);
  for (const k of ['red', 'engobe', 'anthracite', 'darkgrey', 'slate', 'brown']) assert.ok(keys.includes(k), k);
  R.ROOF_COLORS.forEach(([, c]) => assert.match(c, HEX));
  assert.equal(new Set(keys).size, keys.length);
});

test('dark grey tiles (Miicki): the colour and the cover kept, the dormers a little darker', () => {
  const r = { type: 'gable' };
  R.setRoofLook(r, { color: '#5C6066', cover: 'tiles' });
  assert.deepEqual(R.roofLook(r), { color: '#5c6066', cover: 'tiles' });
  assert.equal(R.roofHex(r), '#5c6066');
  const lum = (h) => { const n = parseInt(h.slice(1), 16); return (n >> 16) + ((n >> 8) & 255) + (n & 255); };
  assert.ok(lum(R.dormerHex(r)) < lum(R.roofHex(r)), 'the dormers are darker');
  const fin = R.roofFinish(r), fd = R.roofFinish(r, true);
  assert.equal(fin.kind, 'rooftiles');
  assert.equal(fin.color, '#5c6066');
  assert.equal(fd.color, R.dormerHex(r));
  assert.ok(fin.rep[0] > 0 && fin.rep[1] > fin.rep[0], 'a tile a little longer than wide');
  assert.match(fin.mean, HEX);
  R.setRoofLook(r, { color: null });
  assert.equal(r.color, undefined, 'back to brick red');
  R.setRoofLook(r, { color: '#a4493b' });
  assert.equal(r.color, undefined, 'brick red is not stored');
  R.setRoofLook(r, { cover: '' });
  assert.equal(r.cover, undefined, 'smooth again');
});

test('every cover draws the whole picture and its relief with a known kind', () => {
  for (const k of R.COVER_KEYS) {
    const fin = R.roofFinish({ cover: k, color: '#3a3e43' });
    assert.ok(fin.kind in P.KINDS, k);
    for (const height of [false, true]) {
      let all = false;
      const g = new Proxy({}, { get: (o, m) => (m === 'fillRect' ? (x, y, w, h) => { if (x <= 0 && y <= 0 && w >= 64 && h >= 64) all = true; } : m === 'createImageData' ? (w, h) => ({ width: w, height: h, data: new Uint8ClampedArray(w * h * 4) }) : () => {}), set: () => true });
      P.drawPattern(g, 64, fin, height);
      assert.ok(all, `${k} ${height ? 'relief' : 'colour'} covers the picture`);
    }
  }
});

test('texture coordinates: rows along the eaves, up the slope, the same on both sides of a seam', () => {
  const fin = { angle: 0, rep: [1, 1] };
  // a slope rising towards +x at 45°: (0,0,0) (1,1,0) (0,0,1)
  const uv = R.slopeUVs([0, 0, 0, 1, 1, 0, 0, 0, 1], fin);
  assert.equal(uv.length, 6);
  assert.ok(Math.abs(uv[3] - Math.SQRT2) < 1e-9, 'up the slope: the length along it');
  assert.ok(Math.abs(uv[2] - uv[0]) < 1e-9, 'the first two corners lie on one row along the eaves, u apart only by the eaves');
  assert.ok(Math.abs(Math.abs(uv[4] - uv[0]) - 1) < 1e-9, 'along the eaves: one metre');
  // the same slope from the other side of the house (normal pointing down: turned up) gives the same rows
  const back = R.slopeUVs([0, 0, 0, 0, 0, 1, 1, 1, 0], fin);
  assert.ok(Math.abs(back[5] - Math.SQRT2) < 1e-9);
  // flat: x and z; a triangle without area: zeros
  assert.deepEqual(R.slopeUVs([0, 0, 0, 2, 0, 0, 0, 0, 3], fin).map((v) => Math.abs(v)), [0, 0, 2, 0, 0, 3]);
  assert.deepEqual(R.slopeUVs([0, 0, 0, 1, 0, 0, 2, 0, 0], fin), [0, 0, 0, 0, 0, 0]);
});

test('dormers on their own (#823): nothing set: as before, the main roof a little darker, cheeks like the facade', () => {
  const r = { color: '#3a3e43', cover: 'tiles', dormers: [{}] };
  assert.deepEqual(R.dormerRoof(r, r.dormers[0]), { color: R.dormerHex(r), cover: 'tiles' });
  assert.equal(R.dormerRoofFrom(r, r.dormers[0]), 'roof');
  assert.equal(R.dormerCheeks(r, r.dormers[0]), null);
  assert.deepEqual(R.dormerRoofFinish(r, {}), R.roofFinish(r, true), 'the same finish as before');
  assert.equal(R.dormerRoof({}, null).color, R.DORMER_RED);
});

test('rhiermei: red tiles on the house, all dormers zinc grey standing seam, cheeks and front sheet metal', () => {
  const r = { cover: 'tiles', dormers: [{}, {}] };
  R.setDormerOwn(r, null, true);
  assert.deepEqual(r.dormerLook, { cover: 'tiles' }, 'switched on: as they look now');
  R.setDormerLook(r, null, { color: '#9AA1A8', cover: 'metal' });
  assert.deepEqual(r.dormerLook, { color: '#9aa1a8', cover: 'metal' });
  for (const d of r.dormers) {
    assert.deepEqual(R.dormerRoof(r, d), { color: '#9aa1a8', cover: 'metal' });
    assert.equal(R.dormerRoofFrom(r, d), 'all');
    assert.equal(R.dormerRoofFinish(r, d).kind, 'seams');
  }
  assert.equal(R.roofHex(r), R.ROOF_RED, 'the main roof stays red');
  R.setCheeks(r, null, { cheeks: 'metal' });
  assert.equal(r.dormerCheeks, 'metal');
  assert.deepEqual(R.dormerCheeks(r, r.dormers[0]), { color: '#9aa1a8' }, 'the metal takes the dormers\' colour');
  R.setCheeks(r, null, { color: '#b0673c' });
  assert.deepEqual(R.dormerCheeks(r, r.dormers[1]), { color: '#b0673c' });
  const fin = R.cheekFinish('#b0673c');
  assert.equal(fin.kind, 'seams');
  assert.equal(fin.color, '#b0673c');
  R.setCheeks(r, null, { cheeks: 'facade' });
  assert.equal(r.dormerCheeks, undefined, 'like the facade is not stored');
  assert.equal(r.dormerCheekColor, undefined, 'nor a colour for metal that is not there');
  R.setDormerOwn(r, null, false);
  assert.equal(r.dormerLook, undefined);
  assert.deepEqual(R.dormerRoof(r, r.dormers[0]), { color: R.DORMER_RED, cover: 'tiles' }, 'as before again');
});

test('one dormer: its own look and cheeks go before the ones for all dormers', () => {
  const a = {}, b = {}, r = { color: '#5c6066', dormers: [a, b], dormerLook: { color: '#25272a', cover: 'slate' }, dormerCheeks: 'metal' };
  R.setDormerOwn(r, a, true);
  assert.deepEqual(a.look, { color: '#25272a', cover: 'slate' }, 'it starts as it looks now');
  R.setDormerLook(r, a, { color: '#b0673c', cover: 'metal' });
  assert.deepEqual(R.dormerRoof(r, a), { color: '#b0673c', cover: 'metal' });
  assert.equal(R.dormerRoofFrom(r, a), 'own');
  assert.deepEqual(R.dormerRoof(r, b), { color: '#25272a', cover: 'slate' }, 'the other one keeps the look for all');
  assert.deepEqual(R.dormerCheeks(r, a), { color: '#b0673c' }, 'metal for all, in its own colour');
  R.setCheeks(r, a, { cheeks: 'facade' });
  assert.equal(R.dormerCheeks(r, a), null, 'this one like the facade');
  assert.deepEqual(R.dormerCheeks(r, b), { color: '#25272a' });
  R.setCheeks(r, a, { cheeks: 'metal', color: '#c2c7cc' });
  assert.deepEqual(R.dormerCheeks(r, a), { color: '#c2c7cc' });
  R.setCheeks(r, a, { cheeks: null });
  assert.equal(a.cheeks, undefined, 'like all dormers again');
  assert.equal(a.cheekColor, undefined);
  R.setDormerLook(r, a, { color: null, cover: '' });
  assert.deepEqual(a.look, {}, 'own look, colour and cover cleared');
  assert.deepEqual(R.dormerRoof(r, a), { color: R.dormerHex(r), cover: undefined }, 'own and empty: the darker main colour, smooth');
  R.setDormerLook(r, a, { color: R.dormerHex(r) });
  assert.equal(a.look.color, undefined, 'the default colour is not stored');
});

test('what is stored badly is ignored; the new colours silver and copper are there', () => {
  const r = { dormerLook: 'zinc', dormerCheeks: 'wood', dormers: [{ look: [1], cheeks: 'glass', cheekColor: 'red' }] };
  assert.equal(R.dormerRoofFrom(r, r.dormers[0]), 'roof');
  assert.equal(R.dormerCheeks(r, r.dormers[0]), null);
  assert.deepEqual(R.dormerRoof(r, { look: { color: 'blue', cover: 'straw' } }), { color: R.DORMER_RED, cover: undefined });
  assert.deepEqual(R.dormerCheeks({}, { cheeks: 'metal', cheekColor: 'nope' }), { color: R.ZINC });
  const keys = R.ROOF_COLORS.map(([k]) => k);
  assert.ok(keys.includes('silver') && keys.includes('copper') && keys.includes('zinc'));
  R.setCheeks(r, null, { cheeks: 'facade' });
  assert.equal(r.dormerCheeks, undefined);
  R.setDormerOwn(null, null, true);                                 // nothing to set: no error
});
