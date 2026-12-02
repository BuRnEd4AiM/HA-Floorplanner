/* Cutting walls at the roof (#260, #265): a wall material gets a few lines of shader that drop every pixel above the roof surface,
 * not outside the roofs (#858: a balcony's railing beside the house), except inside a dormer (under a shed dormer up to its sloping roof, #339). Three's own clipping planes cannot keep a dormer (they only cut), so this is done by hand. The maths is the
 * same as keptAt in attic.js (unit tested there). */
import * as THREE from './vendor/three.module.min.js';

export const MAX_PLANES = 16, MAX_ROOMS = 8, MAX_ROOFS = 6;

/** the uniforms for one cut: clip = { planes: [[nx, ny, nz, d] or [nx, ny, nz, d, axisX, from, to] (#342)], rooms: [{ x0, x1, z0, z1, top, gh, at, alongX, rise, fb, dir }],
 *  groups: [{ n, box }] (several roofs, #621, see joinCuts in attic.js; none: one roof) }, all in the world frame. Only whole roofs are
 *  taken, as many as fit */
export function atticUniforms(clip) {
  const roofs = [], planes = [], group = [];
  let k = 0;
  for (const { n, box } of clip.groups || [{ n: clip.planes.length, box: null }]) {
    const own = clip.planes.slice(k, (k += n)).slice(0, roofs.length ? Infinity : MAX_PLANES);   // the main roof always (as before: its first planes)
    if (roofs.length >= MAX_ROOFS || planes.length + own.length > MAX_PLANES) continue;
    own.forEach((p) => { planes.push(p); group.push(roofs.length); });
    roofs.push(box);
  }
  const rooms = clip.rooms.slice(0, MAX_ROOMS);
  const fill = (n, f) => Array.from({ length: n }, (_, i) => f(i));
  const BIG = 1e6;
  return {
    atticPlanes: { value: fill(MAX_PLANES, (i) => new THREE.Vector4(...(planes[i] || [0, 0, 0, 1]).slice(0, 4))) },
    atticRange: { value: fill(MAX_PLANES, (i) => { const p = planes[i], g = group[i] ?? 0; return p?.length >= 7 ? new THREE.Vector4(p[4], p[5], p[6], g) : new THREE.Vector4(0, -BIG, BIG, g); }) },
    atticNP: { value: planes.length },
    atticRoof: { value: fill(MAX_ROOFS, (i) => { const b = roofs[i]; return b ? new THREE.Vector4(b.x0, b.x1, b.z0, b.z1) : new THREE.Vector4(-BIG, BIG, -BIG, BIG); }) },
    atticNG: { value: roofs.length },
    atticBox: { value: fill(MAX_ROOMS, (i) => { const q = rooms[i]; return q ? new THREE.Vector4(q.x0, q.x1, q.z0, q.z1) : new THREE.Vector4(); }) },
    atticTop: { value: fill(MAX_ROOMS, (i) => { const q = rooms[i]; return q ? new THREE.Vector4(q.top, q.gh, q.at, q.alongX ? 1 : 0) : new THREE.Vector4(); }) },
    atticRise: { value: fill(MAX_ROOMS, (i) => { const q = rooms[i]; return q ? new THREE.Vector4(q.rise || 0, q.fb || 0, q.dir || 1, 0) : new THREE.Vector4(); }) },
    atticNR: { value: rooms.length },
  };
}

const HEAD = `
uniform vec4 atticPlanes[${MAX_PLANES}];
uniform vec4 atticRange[${MAX_PLANES}];
uniform int atticNP;
uniform vec4 atticRoof[${MAX_ROOFS}];
uniform int atticNG;
uniform vec4 atticBox[${MAX_ROOMS}];
uniform vec4 atticTop[${MAX_ROOMS}];
uniform vec4 atticRise[${MAX_ROOMS}];
uniform int atticNR;
varying vec3 vAtticPos;`;
const CUT = `
  {
    bool under = false, inAny = false;                                     // under one of the roofs (several: an L-shaped house, #621); inside the box of one
    for (int g = 0; g < ${MAX_ROOFS}; g++) {
      if (g >= atticNG || under) break;
      vec4 G = atticRoof[g];
      if (vAtticPos.x < G.x || vAtticPos.x > G.y || vAtticPos.z < G.z || vAtticPos.z > G.w) continue;
      inAny = true;
      bool above = false;
      for (int i = 0; i < ${MAX_PLANES}; i++) {
        if (i >= atticNP) break;
        vec4 R = atticRange[i];
        if (int(R.w + 0.5) != g) continue;
        float ua = R.x > 0.5 ? vAtticPos.x : vAtticPos.z;                 // a plane of a slope piece only counts along its stretch (#342)
        if (ua >= R.y && ua <= R.z && dot(atticPlanes[i].xyz, vAtticPos) + atticPlanes[i].w < 0.0) above = true;
      }
      if (!above) under = true;
    }
    if (!under && inAny) {                                                // outside every roof nothing is over it: kept (#858)
      bool inside = false;
      for (int i = 0; i < ${MAX_ROOMS}; i++) {
        if (i >= atticNR) break;
        vec4 B = atticBox[i], T = atticTop[i], S = atticRise[i];
        if (vAtticPos.x >= B.x && vAtticPos.x <= B.y && vAtticPos.z >= B.z && vAtticPos.z <= B.w) {
          float u = T.w > 0.5 ? vAtticPos.x : vAtticPos.z;
          float b = T.w > 0.5 ? vAtticPos.z : vAtticPos.x;
          float hw = T.w > 0.5 ? (B.y - B.x) * 0.5 : (B.w - B.z) * 0.5;
          if (vAtticPos.y <= T.x + T.y * max(0.0, 1.0 - abs(u - T.z) / hw) + S.x * max(0.0, (b - S.y) * S.z)) inside = true;
        }
      }
      if (!inside) discard;
    }
  }`;

/** cut material m at the roof (uniforms from atticUniforms, shared by all materials of one floor); m.userData.attic: how many planes.
 *  Both sides are drawn (#628): where the cut opens a wall at the top, its inside shows in its colour, so the wall looks solid up to
 *  the slope instead of hollow */
export function cutAtRoof(m, uniforms) {
  m.userData.attic = uniforms.atticNP.value; m.userData.atticU = uniforms;
  m.side = THREE.DoubleSide;
  m.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\nvarying vec3 vAtticPos;`)
      .replace('#include <project_vertex>', `#include <project_vertex>\n  vAtticPos = (modelMatrix * vec4(transformed, 1.0)).xyz;`);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>${HEAD}`)
      .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>${CUT}`);
  };
  m.customProgramCacheKey = () => 'attic';
  m.needsUpdate = true;
}

/** the same cut for a ShaderMaterial of our own (roomlight.js: the hologram floor, the light pool and the light on the walls of a room):
 *  its shaders get the varying and the test at the start of main (#786: a room on the roof floor, the loft, ends at the slopes) */
export function cutShaderAtRoof(m, uniforms) {
  m.userData.attic = uniforms.atticNP.value; m.userData.atticU = uniforms;
  Object.assign(m.uniforms, uniforms);
  m.vertexShader = `varying vec3 vAtticPos;\n${m.vertexShader.replace(/void main\(\)\s*\{/, (s) => `${s}\n  vAtticPos = (modelMatrix * vec4(position, 1.0)).xyz;`)}`;
  m.fragmentShader = `${HEAD}\n${m.fragmentShader.replace(/void main\(\)\s*\{/, (s) => `${s}${CUT}`)}`;
  m.needsUpdate = true;
}
/** cut any material at the roof: three's own (cutAtRoof) or one of our ShaderMaterials (cutShaderAtRoof) */
export const cutAnyAtRoof = (m, uniforms) => (m.isShaderMaterial ? cutShaderAtRoof(m, uniforms) : cutAtRoof(m, uniforms));

/* Only over one room: the roof over a focused room is drawn see-through, cut to the room's outline (a point-in-polygon test per pixel,
 * the same as pointInPoly in roomclip.js). */
export const MAX_POLY = 32;
/** the uniforms for the outline pts [[x, z], ...] of a room (world frame), at most MAX_POLY corners */
export function polyUniforms(pts) {
  const p = pts.slice(0, MAX_POLY);
  return { polyPts: { value: Array.from({ length: MAX_POLY }, (_, i) => new THREE.Vector2(...(p[i] || [0, 0]))) }, polyN: { value: p.length } };
}
const POLY = `
  {
    bool inPoly = false;
    for (int i = 0; i < ${MAX_POLY}; i++) {
      if (i >= polyN) break;
      vec2 a = polyPts[i], b = polyPts[i == 0 ? polyN - 1 : i - 1];
      if ((a.y > vPolyPos.z) != (b.y > vPolyPos.z) && vPolyPos.x < (b.x - a.x) * (vPolyPos.z - a.y) / (b.y - a.y) + a.x) inPoly = !inPoly;
    }
    if (!inPoly) discard;
  }`;
/** drop every pixel of material m that is not over the room (uniforms from polyUniforms) */
export function clipToPoly(m, uniforms) {
  m.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\nvarying vec3 vPolyPos;`)
      .replace('#include <project_vertex>', `#include <project_vertex>\n  vPolyPos = (modelMatrix * vec4(transformed, 1.0)).xyz;`);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\nuniform vec2 polyPts[${MAX_POLY}];\nuniform int polyN;\nvarying vec3 vPolyPos;`)
      .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>${POLY}`);
  };
  m.customProgramCacheKey = () => 'roompoly';
  m.needsUpdate = true;
}
