/* Radar presence sensors that say where somebody is (LD2450 and alike): their X / Y readings as points of the plan. Pure logic, no
 * three.js, no DOM (unit test: tests/radar.test.mjs); radarui.js draws the figures.
 * A device of type 'radar' has targets: [{ x, y }] (up to MAX_TARGETS pairs of entities), fov, range and radarSwap (left and right
 * swapped: a sensor hung upside down, or a firmware that counts the other way). y: straight ahead of the sensor, x: to its side. */
export const MAX_TARGETS = 3;
export const RADAR = { fov: 120, range: 6 };                       // what an LD2450 sees
const METRES = { mm: 0.001, cm: 0.01, m: 1, in: 0.0254, ft: 0.3048 };
export const isLength = (unit) => unit in METRES;

/** a reading in metres, null when there is none; without a unit it counts as mm (what the LD2450 sends) */
export function metres(s) {
  const v = s ? parseFloat(s.state) : NaN;
  return Number.isFinite(v) ? v * (METRES[s.unit] ?? METRES.mm) : null;
}

/** the point (x, y metres, as the sensor d measures it) in the plan */
export function toPlan(d, x, y) {
  const r = (d.rot || 0) * Math.PI / 180, s = d.radarSwap ? -x : x;
  return { x: d.x + y * Math.sin(r) + s * Math.cos(r), z: d.z + y * Math.cos(r) - s * Math.sin(r) };
}

/** who the sensor sees now: [{ i (which target), x, z }]. 0 / 0 is the sensor's "nobody"; farther than its range is noise */
export function radarTargets(d, states) {
  if (d?.type !== 'radar') return [];
  return (d.targets || []).slice(0, MAX_TARGETS).flatMap((p, i) => {
    const x = metres(states[p?.x]), y = metres(states[p?.y]);
    if (x === null || y === null || (x === 0 && y === 0) || Math.hypot(x, y) > (d.range ?? RADAR.range)) return [];
    return [{ i, ...toPlan(d, x, y) }];
  });
}

/** all pairs that belong to the X entity of the first target, by its name (…_target_1_x → …_target_1_y, …_target_2_x …); only those
 *  Home Assistant has (has(entity)). Without a Y of that name: only the X, the Y is picked by hand */
export function guessTargets(xId, has) {
  const yOf = (id) => { const y = id.replace(/_x(?=_\d+$|$)/, '_y'); return y !== id && has(y) ? y : ''; };
  const out = [{ x: xId, y: yOf(xId) }];
  for (let n = 2; n <= MAX_TARGETS; n++) {
    const x = xId.replace(/(target|ziel|person|object|objekt)(_?)1(?=_|$)/, `$1$2${n}`);
    if (x === xId || !has(x) || !yOf(x)) break;
    out.push({ x, y: yOf(x) });
  }
  return out;
}

/** where a figure goes when its target is at next: the readings tremble by a few cm while somebody sits, so less than STILL is no move */
export const STILL = 0.15;
export const settle = (goal, next) => (goal && next && Math.hypot(next.x - goal.x, next.z - goal.z) < STILL ? goal : next);

/** ms a figure waits when its target is gone: a sensor loses somebody for a few seconds now and then. Not when one of the targets seen now
 * is right there: then the sensor only gave that person another number */
export const HOLD = 5000;
export const waits = (goal, seen) => !!goal && !seen.some((p) => Math.hypot(p.x - goal.x, p.z - goal.z) < 0.5);

/** targets with entity id at place i, axis k; picking the first X fills in the rest by name (also when another sensor was there before).
 * Empty pairs at the end are dropped */
export function setTarget(targets, i, k, id, has) {
  const all = i === 0 && k === 'x' && id ? guessTargets(id, has) : [];
  if (all[0]?.y) return all;
  const out = (targets || []).map((p) => ({ x: p.x || '', y: p.y || '' }));
  while (out.length <= i) out.push({ x: '', y: '' });
  out[i][k] = id || '';
  while (out.length && !out.at(-1).x && !out.at(-1).y) out.pop();
  return out;
}
