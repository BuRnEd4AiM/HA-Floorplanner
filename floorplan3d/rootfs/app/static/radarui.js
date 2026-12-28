/* The people a radar sensor sees (radar.js), in 3D: a figure per target that glides to its new place, gone when nobody is there. In the
 * editor the sensor also shows what it can see (the cone of cameras.js).
 * initRadar({ isLive(), states(), makeModel(type), cams }) */
import { radarTargets, settle, waits, HOLD, RADAR } from './radar.js';

const GLIDE = 250;                                                 // ms: how fast a figure follows (most of the way in about half a second)

export function initRadar(ctx) {
  const shown = new Map();                                         // device id -> { d, g, lift(x, z), shows(x, z), figs: [{ m, goal, gone (since when, 0 = seen) }] }
  let last = 0;

  function figure(g) {
    const m = ctx.makeModel('presence');
    m.userData.glow.forEach((x) => { x.emissive.set(0xffd27a); x.emissiveIntensity = 1.4; });
    m.visible = false;
    g.add(m);
    return { m, goal: null, gone: 0 };
  }
  /** the states or the sensor's place changed */
  function update() {
    shown.forEach((s, id) => {
      const cone = ctx.cams.cones.get(id);
      if (cone) cone.mesh.visible = !ctx.isLive();
      const now = new Map(radarTargets(s.d, ctx.states()).filter((p) => s.shows(p.x, p.z)).map((p) => [p.i, p]));
      now.forEach((p, i) => { s.figs[i] ??= figure(s.g); });
      s.figs.forEach((f, i) => {
        const p = now.get(i);
        const next = p ? { x: p.x, y: s.lift(p.x, p.z), z: p.z } : null;
        if (!next && ctx.isLive() && waits(f.goal, [...now.values()])) { f.gone ||= performance.now(); return; }   // animate() takes it away
        f.gone = 0;
        f.goal = ctx.isLive() ? settle(f.goal, next) : next;       // in the editor every cm counts (turning the sensor, comparing places)
        if (f.goal && !f.m.visible) f.m.position.copy(f.goal);     // somebody new: there at once, not gliding in from the last place
        f.m.visible = !!f.goal;
      });
    });
  }
  return {
    /** sensor d in the group g of its floor, with its cone. lift(x, z): the height of the floor there, shows(x, z): is that place drawn */
    add(g, d, { lift, shows }) {
      shown.set(d.id, { d, g, lift, shows, figs: [] });
      return (d.fov ?? RADAR.fov) > 0 ? ctx.cams.addCone({ ...d, fov: d.fov ?? RADAR.fov, range: d.range ?? RADAR.range }) : null;
    },
    clear() { shown.clear(); },                                    // the figures go with their floor's group
    update,
    /** before a picture is drawn; true while a figure moves */
    animate(now) {
      const k = 1 - Math.exp(-Math.min(now - last, 100) / GLIDE);
      let moving = false;
      last = now;
      shown.forEach((s) => s.figs.forEach((f) => {
        if (f.gone && now - f.gone >= HOLD) { f.gone = 0; f.goal = null; f.m.visible = false; }
        const { m, goal } = f;
        if (!goal || m.position.distanceTo(goal) < 0.005) return;
        m.position.lerp(goal, k); moving = true;
      }));
      return moving;
    },
    /** where the figures stand (for tests) */
    places: (id) => (shown.get(id)?.figs || []).filter((f) => f.m.visible).map((f) => [f.m.position.x, f.m.position.z]),
  };
}
