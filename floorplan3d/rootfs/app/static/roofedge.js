/* 🏠 The thickness of a roof at its edge (the owner, 2026-12-01: „das Dach wirklich nur ein Strich ist, also überhaupt keine Dicke hat“):
 * the roof is one surface, from the side only a line. A band hangs from its outer edge (the eaves, the verges, the high side of a shed
 * roof, the edge of a flat roof), EDGE.depth deep, like the fascia and the verge tiles of a real roof. Only the outer edge: not the holes
 * under dormers and roof windows. Works on any roof surface as triangles (the main roof, the further roofs, the little roofs of dormers):
 * the outline seen from above (the union of its triangles), the height of the surface along it.
 * Pure (no three.js, no DOM; unit test: tests/roofedge.test.mjs); roofs.js draws the band. */
import polygonClipping from './vendor/polygon-clipping.js';

/** depth: how deep the band hangs under the roof's surface (m); flat: the same for a flat roof (its slab is 10 cm thick, roofs.js);
 *  dormer: under the little roof of a dormer */
export const EDGE = { depth: 0.2, flat: 0.1, dormer: 0.12 };

const EPS = 1e-6;
/** the triangles of tris ([[x, y, z], ...], 3 points per triangle) that are not upright, as { p: [a, b, c], area } seen from above */
function lying(tris) {
  const out = [];
  for (let i = 0; i + 2 < tris.length; i += 3) {
    const [a, b, c] = [tris[i], tris[i + 1], tris[i + 2]];
    const area = ((b[0] - a[0]) * (c[2] - a[2]) - (c[0] - a[0]) * (b[2] - a[2])) / 2;
    if (Math.abs(area) > 1e-9) out.push({ p: [a, b, c], area });
  }
  return out;
}
/** the height of the surface at (x, z): the highest triangle there (its edge included), or null outside */
function heightAt(ts, x, z) {
  let best = null;
  ts.forEach(({ p: [a, b, c], area }) => {
    const w1 = ((b[0] - x) * (c[2] - z) - (c[0] - x) * (b[2] - z)) / 2 / area, w2 = ((c[0] - x) * (a[2] - z) - (a[0] - x) * (c[2] - z)) / 2 / area, w3 = 1 - w1 - w2;
    if (w1 < -EPS || w2 < -EPS || w3 < -EPS) return;
    const y = w1 * a[1] + w2 * b[1] + w3 * c[1];
    if (best === null || y > best) best = y;
  });
  return best;
}
/** the outer edges of the roof seen from above: rings [[x, z], ...] (holes left out) */
export function outerRings(tris) {
  const ts = lying(tris);
  if (!ts.length) return [];
  try {
    const polys = ts.map(({ p, area }) => { const r = (area > 0 ? p : [p[0], p[2], p[1]]).map((q) => [q[0], q[2]]); return [[...r, r[0]]]; });
    return polygonClipping.union(...polys).map((poly) => poly[0].slice(0, -1));
  } catch { return []; }
}
/** the band under the outer edge of the roof surface tris: triangles ([x, y, z] points, 3 per triangle), hanging `depth` under the surface.
 *  Every corner of the roof that lies on the edge splits it (a verge goes up to the ridge and down again) */
export function edgeBand(tris, depth = EDGE.depth) {
  const ts = lying(tris), rings = outerRings(tris), out = [];
  if (!ts.length || !(depth > 0)) return out;
  const corners = ts.flatMap((t) => t.p);
  rings.forEach((ring) => ring.forEach((p, i) => {
    const q = ring[(i + 1) % ring.length], dx = q[0] - p[0], dz = q[1] - p[1], L2 = dx * dx + dz * dz;
    if (L2 < 1e-10) return;
    const L = Math.sqrt(L2), ts_ = [0, 1];
    corners.forEach((c) => {                                         // the corners of the roof lying on this side split it
      const t = ((c[0] - p[0]) * dx + (c[2] - p[1]) * dz) / L2, off = Math.abs((c[0] - p[0]) * dz - (c[2] - p[1]) * dx) / L;
      if (t > 1e-6 && t < 1 - 1e-6 && off < 1e-4) ts_.push(t);
    });
    const at = [...new Set(ts_.map((t) => Math.round(t * 1e7) / 1e7))].sort((u, v) => u - v);
    for (let k = 0; k + 1 < at.length; k++) {
      const P = [p[0] + dx * at[k], p[1] + dz * at[k]], Q = [p[0] + dx * at[k + 1], p[1] + dz * at[k + 1]];
      const yp = heightAt(ts, ...P), yq = heightAt(ts, ...Q);
      if (yp === null || yq === null) continue;
      const a = [P[0], yp, P[1]], b = [Q[0], yq, Q[1]], c = [Q[0], yq - depth, Q[1]], d = [P[0], yp - depth, P[1]];
      out.push(a, b, c, a, c, d);
    }
  }));
  return out;
}
