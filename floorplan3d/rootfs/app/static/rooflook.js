/* The look of a roof (#752, Miicki: "Mein Haus hat zum Beispiel dunkelgraue Ziegel, in der App ist das Dach aber immer ziegelrot"): its
 * colour (roof.color, '#rrggbb'; none: brick red as always) and what it is covered with (roof.cover: tiles, beaver tails, slate, metal with
 * standing seams; none: one smooth colour as before). The further roofs of the floor and the little roofs of the dormers take the same, the
 * dormers a little darker (as red was to dark red). Pure (unit test: tests/rooflook.test.mjs): the colours to choose from, cleaning what is
 * stored, the finish to draw (patterns.js draws it, finishtex.js makes the texture) and the texture coordinates on the slopes.
 * The dormers on their own (#823, rhiermei: red tiles on the house, the dormers clad in zinc grey sheet metal): their little roofs can have
 * a look of their own, for all dormers of the floor's roofs (roof.dormerLook { color, cover }) or for one dormer (dormer.look, before
 * the one for all); their fronts and cheeks are like the facade (as always) or sheet metal (roof.dormerCheeks / dormer.cheeks 'metal',
 * its colour roof.dormerCheekColor / dormer.cheekColor; a dormer's cheeks 'facade' or 'metal' go before the ones for all). */
import { cleanHex, repeatOf, mixHex, planeUV } from './finishes.js';

export const ROOF_RED = '#a4493b';
export const DORMER_RED = '#8f3b2f';
/** the colours to tap: [key, colour] (the names are under look.roof.<key>) */
export const ROOF_COLORS = [
  ['red', ROOF_RED], ['engobe', '#7a2e26'], ['brown', '#6b4a36'], ['anthracite', '#3a3e43'],
  ['darkgrey', '#5c6066'], ['slate', '#48505a'], ['black', '#25272a'], ['zinc', '#9aa1a8'], ['silver', '#c2c7cc'], ['copper', '#b0673c'],
];
export const ZINC = '#9aa1a8';                                     // sheet metal on a dormer's cheeks, unless set (#823)
/** what a roof is covered with: kind (patterns.js), p (details of the drawing), size (one tile, a seam apart; metres), rough, bump */
export const ROOF_COVERS = {
  tiles: { kind: 'rooftiles', size: 0.3, rough: 0.75, bump: 1.4 },
  beaver: { kind: 'shingles', size: 0.18, rough: 0.8, bump: 1.2 },
  slate: { kind: 'shingles', p: { square: true }, size: 0.25, rough: 0.55, bump: 1 },
  metal: { kind: 'seams', size: 0.5, rough: 0.4, bump: 0.8 },
};
export const COVER_KEYS = Object.keys(ROOF_COVERS);

/** a cover as stored: a known one, else undefined (smooth) */
export const cleanCover = (v) => (typeof v === 'string' && Object.hasOwn(ROOF_COVERS, v) ? v : undefined);
/** the look of roof spec r as stored: { color, cover }, only what is valid (undefined: as always) */
export function roofLook(r) {
  const o = {}, c = cleanHex(r?.color), k = cleanCover(r?.cover);
  if (c) o.color = c;
  if (k) o.cover = k;
  return o;
}
/** set the colour (null: brick red again) or the cover (null: smooth) of roof r; returns r */
export function setRoofLook(r, patch) {
  if ('color' in patch) { const c = cleanHex(patch.color); if (c && c !== ROOF_RED) r.color = c; else delete r.color; }
  if ('cover' in patch) { const k = cleanCover(patch.cover); if (k) r.cover = k; else delete r.cover; }
  return r;
}
/** the colour of the slopes */
export const roofHex = (r) => cleanHex(r?.color) || ROOF_RED;
/** the colour of the dormers' little roofs: a little darker than the slopes */
export const dormerHex = (r) => { const c = cleanHex(r?.color); return c ? mixHex(c, '#000000', 0.14) : DORMER_RED; };

/** the finish of a cover k in colour color (see roofFinish), null when it is smooth */
export function coverFinish(k, color) {
  if (!cleanCover(k) || !cleanHex(color)) return null;
  const d = ROOF_COVERS[k], color2 = mixHex(color, '#000000', 0.5), p = d.p || {};
  return { key: `roof.${k}`, kind: d.kind, p, color, color2, size: d.size, angle: 0, rough: d.rough, bump: d.bump, rep: repeatOf(d.kind, p, d.size), mean: mixHex(color, color2, 0.15) };
}
/** the finish of a roof's surface (like finishes.js resolve: { key, kind, p, color, color2, size, angle, rough, bump, rep, mean }) or null
 *  when it is smooth; dormer: the darker colour of a dormer's roof */
export function roofFinish(r, dormer = false) {
  return coverFinish(r?.cover, dormer ? dormerHex(r) : roofHex(r));
}

/* ---- the dormers on their own (#823) ---- */
export const CHEEKS = ['facade', 'metal'];
const ownOf = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : null);
/** a cladding as stored: 'facade' or 'metal', else undefined */
export const cleanCheeks = (v) => (CHEEKS.includes(v) ? v : undefined);
/** where the look of dormer d's little roof comes from: 'own' (d.look), 'all' (roof.dormerLook of the floor's main roof r), 'roof' (the
 *  main roof, a little darker, as always) */
export const dormerRoofFrom = (r, d) => (ownOf(d?.look) ? 'own' : ownOf(r?.dormerLook) ? 'all' : 'roof');
/** the look of dormer d's little roof (r: the floor's main roof): { color, cover } (cover undefined: smooth). With a look of its own the
 *  colour not set is the darker one of the main roof; the cover not set is smooth */
export function dormerRoof(r, d) {
  const own = ownOf(d?.look) || ownOf(r?.dormerLook);
  if (!own) return { color: dormerHex(r), cover: cleanCover(r?.cover) };
  return { color: cleanHex(own.color) || dormerHex(r), cover: cleanCover(own.cover) };
}
/** the finish of dormer d's little roof, null when it is smooth */
export const dormerRoofFinish = (r, d) => { const L = dormerRoof(r, d); return coverFinish(L.cover, L.color); };
/** the colour sheet metal on dormer d's cheeks has when none is set: the colour of its own roof look, else zinc grey */
export const cheekDefault = (r, d) => cleanHex((ownOf(d?.look) || ownOf(r?.dormerLook))?.color) || ZINC;
/** the cladding of dormer d's front and cheeks: null (like the facade, as always) or { color } (sheet metal); a dormer's own 'facade' or
 *  'metal' goes before the one for all dormers (roof.dormerCheeks) */
export function dormerCheeks(r, d) {
  const k = cleanCheeks(d?.cheeks), metal = k ? k === 'metal' : cleanCheeks(r?.dormerCheeks) === 'metal';
  if (!metal) return null;
  return { color: cleanHex(k ? d.cheekColor : r?.dormerCheekColor) || cheekDefault(r, d) };
}
/** sheet metal with standing seams on the cheeks: the seams run up the wall (slopeUVs: up = y on an upright face) */
export const cheekFinish = (color) => coverFinish('metal', cleanHex(color) || ZINC);
/** switch the own look of the dormers' roofs on or off: d null: all dormers of r (r.dormerLook), else one dormer (d.look). Switched on it
 *  starts as they look now; the cover is kept */
export function setDormerOwn(r, d, on) {
  const host = d || r, key = d ? 'look' : 'dormerLook';
  if (!host) return;
  if (!on) { delete host[key]; return; }
  if (ownOf(host[key])) return;
  const now = dormerRoof(r, d), o = {};
  if (now.color !== dormerHex(r)) o.color = now.color;
  if (now.cover) o.cover = now.cover;
  host[key] = o;
}
/** set the colour (null: the darker one of the main roof) or the cover (null / '': smooth) of the own look (see setDormerOwn; switched on
 *  by it) */
export function setDormerLook(r, d, patch) {
  const host = d || r, key = d ? 'look' : 'dormerLook';
  if (!host) return;
  const o = ownOf(host[key]) || (host[key] = {});
  if ('color' in patch) { const c = cleanHex(patch.color); if (c && c !== dormerHex(r)) o.color = c; else delete o.color; }
  if ('cover' in patch) { const k = cleanCover(patch.cover); if (k) o.cover = k; else delete o.cover; }
}
/** set the cladding of the cheeks: d null: all dormers of r ('metal', else like the facade), else dormer d ('facade', 'metal', or null:
 *  like all dormers); color: the sheet metal's colour (null: the default, see cheekDefault) */
export function setCheeks(r, d, patch) {
  const host = d || r;
  if (!host) return;
  const kKey = d ? 'cheeks' : 'dormerCheeks', cKey = d ? 'cheekColor' : 'dormerCheekColor';
  if ('cheeks' in patch) { const k = cleanCheeks(patch.cheeks); if (k && (d || k === 'metal')) host[kKey] = k; else delete host[kKey]; }
  if ('color' in patch) { const c = cleanHex(patch.color); if (c) host[cKey] = c; else delete host[cKey]; }
  if (host[kKey] !== 'metal') delete host[cKey];                                   // no colour kept for metal that is not there
}

/** texture coordinates of triangles (pos: x, y, z of three corners each, a flat list) on a roof: on every slope the rows of tiles run
 *  along the eaves and the seams down the slope (u along the eaves, v up the slope, in pictures of finish fin); flat parts take x and z.
 *  Returns the flat list u, v per corner. */
export function slopeUVs(pos, fin) {
  const uv = new Array((pos.length / 3) * 2).fill(0);
  for (let t = 0; t + 8 < pos.length; t += 9) {
    const ax = pos[t], ay = pos[t + 1], az = pos[t + 2];
    const ux = pos[t + 3] - ax, uy = pos[t + 4] - ay, uz = pos[t + 5] - az, vx = pos[t + 6] - ax, vy = pos[t + 7] - ay, vz = pos[t + 8] - az;
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    const nl = Math.hypot(nx, ny, nz);
    if (nl < 1e-12) continue;                                    // a triangle without area
    nx /= nl; ny /= nl; nz /= nl;
    if (ny < 0) { nx = -nx; ny = -ny; nz = -nz; }                  // the side that faces up
    const h = Math.hypot(nx, nz);
    let ex = 1, ez = 0, sx = 0, sy = 0, sz = 1;                    // flat: x and z
    if (h > 1e-3) {
      const dx = nx / h, dz = nz / h;                             // down the slope (where the normal leans to)
      ex = -dz; ez = dx;                                          // along the eaves
      sx = -dx * ny; sy = h; sz = -dz * ny;                       // up the slope, in the plane of the slope
    }
    for (let k = 0; k < 3; k++) {
      const x = pos[t + 3 * k], y = pos[t + 3 * k + 1], z = pos[t + 3 * k + 2];
      const [u, v] = planeUV(fin, x * ex + z * ez, x * sx + y * sy + z * sz);
      uv[(t / 3 + k) * 2] = u; uv[(t / 3 + k) * 2 + 1] = v;
    }
  }
  return uv;
}
