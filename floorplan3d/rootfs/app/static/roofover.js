/* A balcony under the house's roof (#786, `roofOver`, the tick "Hausdach reicht darüber" in balconyui.js): the roof reaches out over it,
 * and the ridge stays over the middle of the house (Mario, 2026-12-01: "der First des Daches … war nicht in der Mitte des Hauses"; before,
 * the balcony widened the roof's box across the ridge, so the ridge moved towards the balcony and the eave on the other side moved out).
 * Now the balcony makes the box longer only along the ridge (a balcony at a gable end); across the ridge the eave on its side goes out
 * over it as a step of the eave (roofsteps.js, #342: the ridge stays straight and at its height, the slope over the balcony is a little
 * flatter). Only for a gable roof whose size follows the house (no box set by hand) and on a side without steps of its own; a hip, shed
 * or flat roof takes the balcony into its box as before.
 * Pure, no three.js, no DOM (unit test: tests/roofover.test.mjs). */
import { alongXOf, MIN_SECTION } from './roofsteps.js';

const r3 = (v) => Math.round(v * 1000) / 1000;
const EPS = 0.05;                                   // a balcony less than 5 cm past the house does not move the eave

/** does roof r reach over a balcony with its eave (a gable roof; the type is gable when not set) */
export const eaveOver = (r) => !r?.type || r.type === 'gable';

/** the box round a list of points [[x, z], ...] (null for none) */
export function boxOf(pts) {
  if (!pts?.length) return null;
  const xs = pts.map((p) => p[0]), zs = pts.map((p) => p[1]);
  return { x0: Math.min(...xs), x1: Math.max(...xs), z0: Math.min(...zs), z1: Math.max(...zs) };
}

/** the box of the house under roof r (from the points of its walls and rooms, `house`) with the balconies under the roof (`over`: their
 *  outlines): for a gable roof only longer along the ridge, else round all of it (as before) */
export function roofBoxWith(house, over, r) {
  const hb = boxOf(house);
  if (!over?.length) return hb;
  if (!hb || !eaveOver(r)) return boxOf([...(house || []), ...over.flat()]);
  const ob = boxOf(over.flat()), b = { ...hb };
  if (alongXOf(hb, r)) { b.x0 = Math.min(b.x0, ob.x0); b.x1 = Math.max(b.x1, ob.x1); } else { b.z0 = Math.min(b.z0, ob.z0); b.z1 = Math.max(b.z1, ob.z1); }
  return b;
}

/** the steps of the eaves of gable roof r on its base box bb that reach over the balconies `over` (their outlines): [{ side, at, out }]
 *  (roofsteps.js); a side that has steps of its own keeps them and gets none */
export function balconySteps(bb, r, over) {
  if (!bb || !eaveOver(r) || !over?.length) return [];
  const alongX = alongXOf(bb, r);
  const [A0, A1, B0, B1] = alongX ? [bb.x0, bb.x1, bb.z0, bb.z1] : [bb.z0, bb.z1, bb.x0, bb.x1];
  const own = new Set((r.steps || []).map((s) => (s?.side === 1 || s?.side === 'b' ? 1 : 0)));
  const out = [];
  for (const side of [0, 1]) {
    if (own.has(side)) continue;
    const spans = over.map(boxOf).filter(Boolean).map((b) => {
      const [a0, a1, b0, b1] = alongX ? [b.x0, b.x1, b.z0, b.z1] : [b.z0, b.z1, b.x0, b.x1];
      const o = side === 0 ? B0 - b0 : b1 - B1;
      // close to the end of the roof: up to its end (a step less than MIN_SECTION from it would not count, roofsteps.js)
      const s0 = Math.max(A0, a0), s1 = Math.min(A1, a1);
      return { a0: s0 - A0 < MIN_SECTION ? A0 : s0, a1: A1 - s1 < MIN_SECTION ? A1 : s1, out: o };
    }).filter((s) => s.out > EPS && s.a1 - s.a0 >= MIN_SECTION);
    if (!spans.length) continue;
    const cuts = [...new Set([A0, A1, ...spans.flatMap((s) => [s.a0, s.a1])])].filter((a) => a >= A0 && a <= A1).sort((p, q) => p - q);
    let prev = 0;
    for (let k = 0; k + 1 < cuts.length; k++) {
      const m = (cuts[k] + cuts[k + 1]) / 2;
      const o = r3(Math.max(0, ...spans.filter((s) => m > s.a0 && m < s.a1).map((s) => s.out)));
      if (Math.abs(o - prev) > 1e-9) { out.push({ side, at: r3(cuts[k] - A0), out: o }); prev = o; }
    }
  }
  return out;
}

/** roof r as it is drawn on its base box bb: with the steps of its eaves over the balconies `over` (r itself when there are none) */
export function withBalconies(bb, r, over) {
  const add = balconySteps(bb, r, over);
  return add.length ? { ...r, steps: [...(r.steps || []), ...add] } : r;
}
