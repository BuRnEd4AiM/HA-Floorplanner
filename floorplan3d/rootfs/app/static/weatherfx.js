/* The weather effects over the 3D view: what falls, blows and shines for the weather entity's state, how much of it this device draws and how
 * the drops on the glass live. Chosen per device in ⚙ "Wettereffekte auf diesem Gerät":
 *   full    rain, snow and hail with depth in the wind, drops on the glass, fog, sunbeams, leaves in a storm, soft lightning
 *   light   the same with fewer particles, a coarser picture and 30 frames a second
 *   simple  as before: a pattern of rain or snow moved by CSS, nothing else
 *   off     nothing falls over the picture
 *   auto    full, on phones and tablets light, in the fast performance mode or with "reduce motion" simple; a device that cannot keep up
 *           goes one step down by itself
 * Pure (unit test tests/weatherfx.test.mjs); weatherfxui.js draws. */

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export const LEVELS = ['auto', 'full', 'light', 'simple', 'off'];
export const LEVEL_KEY = 'fp.wxfx';
/** how many drops land on the glass, times the usual number */
export const GLASS = { off: 0, less: 0.45, normal: 1, more: 2.2 };
export const GLASS_KEY = 'fp.wxglass';

/** the choice in use: ?wxfx= / ?wxglass= in the address wins, then what this browser keeps, else the default */
export const pick = (list, param, stored, fallback) => [param, stored].find((v) => list.includes(v)) || fallback;

/** the level drawn for a choice. o: { fast (performance mode "fast"), low (phone, tablet), calm (the system asks for less motion),
 *  weak (steps down after measuring, see tooSlow), gl (WebGL2 works) } */
export function levelFor(choice, o = {}) {
  if (choice === 'off' || choice === 'simple') return choice;
  if (o.gl === false) return 'simple';
  if (choice !== 'auto') return choice;
  if (o.fast || o.calm) return 'simple';
  return ['full', 'light', 'simple'][Math.min(2, (o.low ? 1 : 0) + (o.weak || 0))];
}

/** what a level may cost: particles in the air, drops on the glass, screen pixels per CSS pixel, frames a second (idle: nobody touched the
 *  screen for a while) */
export const COST = {
  full: { air: 1, glass: 420, dpr: 1.5, fps: 60, idleFps: 30, soft: 20 },
  light: { air: 0.4, glass: 150, dpr: 1, fps: 30, idleFps: 30, soft: 12 },
};

/** frames measured before a device counts as too slow, and the longest gap that still counts (ms; longer ones are a pause, not a slow frame) */
export const SLOW_FRAMES = 120, GAP_MAX = 400;
/** the screen comes too late too often: more than half of the frames later than 30 a second (full) or 20 (light); null while measuring */
export function tooSlow(gaps, level) {
  if (gaps.length < SLOW_FRAMES) return null;
  return [...gaps].sort((a, b) => a - b)[gaps.length >> 1] > (level === 'full' ? 34 : 50);
}

const MS = { 'm/s': 1, 'km/h': 1 / 3.6, mph: 0.44704, 'mi/h': 0.44704, kn: 0.514444, 'ft/s': 0.3048 };
/** the wind of the weather entity in m/s (wx: { w, wu }); 0 without one */
export function windMs(wx) {
  const w = wx?.w;
  if (typeof w !== 'number' || !Number.isFinite(w) || w < 0) return 0;
  return wx.wu === 'Beaufort' ? 0.836 * w ** 1.5 : w * (MS[wx.wu] ?? MS['km/h']);
}

/** from this wind on (m/s, Beaufort 6) leaves fly whatever the state says */
export const STORM = 10.8;
const SHOW = {
  sunny: { sun: 1 }, partlycloudy: { sun: 0.65 }, cloudy: {}, 'clear-night': {}, exceptional: {}, windy: { sun: 0.5, leaves: 1 }, 'windy-variant': { leaves: 1 }, fog: { fog: 1 },
  rainy: { rain: 0.5 }, pouring: { rain: 1 }, 'lightning-rainy': { rain: 0.9, flash: 1 }, lightning: { flash: 1 }, hail: { rain: 0.3, hail: 1 },
  snowy: { snow: 0.7 }, 'snowy-rainy': { snow: 0.4, rain: 0.35 },
};
export const KINDS = ['rain', 'snow', 'hail', 'fog', 'sun', 'leaves', 'flash'];
/** how much there is of each effect (0..1) for a state of the weather entity, the wind (m/s) and the height of the sun (degrees) */
export function showFor(state, wind = 0, elev = 90) {
  const s = SHOW[state] || {}, out = Object.fromEntries(KINDS.map((k) => [k, s[k] || 0]));
  if (SHOW[state] && wind >= STORM && !out.snow && !out.fog) out.leaves = Math.max(out.leaves, 0.6);
  out.sun *= clamp((elev + 2) / 3, 0, 1);
  return out;
}

/** how far rain is blown sideways: metres per second sideways, for a wind in m/s (a gale does not make it fall flat) */
export const drift = (wind, max = 7) => max * (1 - Math.exp(-Math.max(0, wind) / 9));

/** 0 up to a, 1 from b on, soft in between */
const ease = (v, a, b) => { const k = clamp((v - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };
/**
 * Where the sun stands behind the house. sun: { az (degrees from north, clockwise), elev }; look: { heading (where the camera looks, degrees
 * from north), pitch (how far down, 0 level .. 90 from above) }. The direction is the real one, so it moves across the sky as the house is
 * turned. The camera mostly looks down and would never see the sky the sun is in: seen level it stands where it really is, else near the top,
 * higher at noon. { x, y (percent of the picture, may be outside), show (0..1, gone behind the camera and seen from above), warm (0..1, how
 * much it shines from behind the camera onto the house instead) }
 */
export function sunView(sun, look) {
  const side = ((((sun.az - look.heading) % 360) + 540) % 360) - 180, away = Math.abs(side), up = look.pitch + sun.elev;
  const real = up < 80 ? 50 - 107 * Math.tan((up * Math.PI) / 180) : -99;                       // 107: a picture 50 degrees high
  const y = Math.max(real, 28 - clamp(sun.elev, 0, 60) / 4) + 5 * Math.min(4, (away / 64) ** 2) - 20 * ease(look.pitch, 60, 80);
  const ahead = 1 - ease(away, 62, 105);
  return { x: 50 + 0.78 * side, y, show: ahead * (1 - ease(look.pitch, 62, 80)), warm: 1 - ahead };
}
/** the colour of the sun and its light: white by day, orange near the horizon ("r,g,b") */
export function sunColour(elev) {
  const low = clamp(1 - elev / 12, 0, 1);
  return `255,${Math.round(252 - 48 * low)},${Math.round(240 - 100 * low)}`;
}
/** the sun and its glow as a layer of the sky (CSS, behind the see-through 3D view): disc `r` pixels. Where it stands, how far the glow goes
 *  and how clearly it shows are variables set by weatherfxui.js (--sun-x, --sun-y, --sun-far, --sun-a), so the sky need not be written again */
export function sunLayer(elev, r) {
  const col = sunColour(elev), c = (a) => `rgba(${col},calc(${a} * var(--sun-a, 0)))`, far = (k) => `calc(${k} * var(--sun-far, 600px))`;
  return `radial-gradient(circle at var(--sun-x, -999px) var(--sun-y, -999px), ${c(1)} 0, ${c(1)} ${r}px, ${c(0.55)} ${r + 2}px, ${c(0.32)} calc(${r}px + ${far(0.05)}), ${c(0.14)} ${far(0.22)}, ${c(0.05)} ${far(0.5)}, ${c(0)} ${far(1)})`;
}

/** the colours of what flies in a storm by the season: blossoms in spring, green leaves in summer, coloured ones in autumn, dry ones in winter */
export function leafColours(month, south = false) {
  const m = (month + (south ? 6 : 0)) % 12;
  if (m >= 2 && m <= 4) return [[0.98, 0.82, 0.88], [1, 0.93, 0.95], [0.56, 0.7, 0.32]];
  if (m >= 5 && m <= 7) return [[0.36, 0.55, 0.22], [0.5, 0.66, 0.28], [0.6, 0.62, 0.25]];
  if (m >= 8 && m <= 10) return [[0.82, 0.42, 0.12], [0.88, 0.63, 0.16], [0.66, 0.2, 0.12]];
  return [[0.45, 0.33, 0.2], [0.55, 0.42, 0.27], [0.38, 0.3, 0.22]];
}

/** a lightning in the clouds: one soft glow, up fast and slowly gone (never a flicker). The brightness (0..1) `s` seconds after it began */
export const flashAt = (s) => (s < 0 || s > 1.4 ? 0 : s < 0.09 ? s / 0.09 : Math.exp(-(s - 0.09) * 3.4));
/** seconds until the next one (rnd: 0..1), at least 7 */
export const flashGap = (rnd) => 7 + rnd * 16;

/** numbers from 0 to 1, the same every time for a seed */
export function random(seed = 1) {
  let s = Math.max(1, Math.floor(seed) % 2147483647);
  return () => ((s = (s * 16807) % 2147483647) / 2147483647);
}

/* ---- the drops on the glass: sizes in CSS pixels ---- */
/** a drop larger than this runs down (some hold on a little longer), and no drop grows beyond BIGGEST (radius) */
export const RUNS = 5.6, BIGGEST = 13;
/** drops that land per second on a million pixels in the heaviest rain */
const LANDING = 62;
const GONE = 0.7;

/**
 * The drops on a pane of glass: they land with a splash, stick, join with what they touch, and once heavy enough run down in fits and
 * starts, taking along what lies in their way and leaving small ones behind; small ones dry up. `drops`: [{ x, y, r (radius), v (speed down),
 * hit (1 as it lands .. 0), seed }]
 */
export class Glass {
  constructor(seed = 7) { this.rnd = random(seed); this.drops = []; this.due = 0; }

  /** a new drop; one that lands on another joins it */
  land(x, y, r) {
    const on = this.drops.find((d) => Math.hypot(d.x - x, d.y - y) < (d.r + r) * 0.72);
    if (on) { this.join(on, r); on.hit = Math.max(on.hit, 0.5); return on; }
    const d = { x, y, r, v: 0, goal: 0, wait: this.rnd() * 0.5, side: 0, left: 0, hit: 1, seed: this.rnd() };
    this.drops.push(d);
    return d;
  }

  join(d, r) { d.r = Math.min(BIGGEST, Math.sqrt(d.r * d.r + r * r)); }

  /** dt seconds on. o: { w, h (the pane), rain (0..1), more (GLASS), wind (sideways, -1..1), max (most drops) } */
  step(dt, o) {
    const { rnd } = this, area = (o.w * o.h) / 1e6, falling = o.rain * o.more;
    this.due += LANDING * falling * area * dt;
    for (; this.due >= 1; this.due -= 1) {
      if (this.drops.length >= o.max) { this.due = 0; break; }
      const r = 1.2 + (4.4 + 4 * o.rain) * rnd() ** 2.6, x = rnd() * o.w, y = rnd() * o.h;
      this.land(x, y, r);
      if (r > 3) for (let i = 0; i < 3; i++) {                          // what splashes off it
        const a = rnd() * 6.283, far = r * (1.7 + rnd() * 1.6);
        this.land(x + Math.cos(a) * far, y + Math.sin(a) * far, 0.8 + rnd() * 0.5).hit = 0;
      }
    }
    const dry = dt * (falling > 0 ? 1 + 30 * Math.max(0, this.drops.length / o.max - 0.7) : 2.5);   // a full pane makes room for new ones
    for (const d of [...this.drops]) {
      if (d.gone) continue;
      d.hit = Math.max(0, d.hit - dt / 0.3);
      d.r -= dry * (d.r < 2 ? 0.085 : 0.03);
      if (d.r < GONE) { d.gone = true; continue; }
      if (d.r > RUNS + 2.4 * d.seed || (d.goal && d.r > RUNS)) {
        d.wait -= dt;
        if (d.wait <= 0) {                                              // stick a while, then run on
          d.goal = rnd() < 0.3 ? 5 : 50 + (d.r - RUNS) * (40 + 60 * rnd());
          d.wait = 0.15 + rnd() * 0.8; d.side = (rnd() - 0.5) * 0.5;
        }
      } else d.goal = 0;
      d.v += (d.goal - d.v) * Math.min(1, dt * 7);
      if (d.v > 1) this.run(d, dt, o);
    }
    this.drops = this.drops.filter((d) => !d.gone);
  }

  run(d, dt, o) {
    const way = d.v * dt;
    d.y += way; d.x += way * (d.side + 0.3 * o.wind); d.left += way;
    if (d.y - d.r * 3 > o.h || d.x < -20 || d.x > o.w + 20) { d.gone = true; return; }
    for (const e of this.drops) {
      if (e === d || e.gone || Math.abs(e.x - d.x) > 22 || Math.hypot(e.x - d.x, e.y - d.y) > (e.r + d.r) * 0.85) continue;
      if (e.y < d.y - d.r && e.r < d.r * 0.5) continue;                 // what it just left behind stays
      this.join(d, e.r); d.x += (e.x - d.x) * Math.min(0.5, (e.r / d.r) ** 2); d.goal += e.r * 8; e.gone = true;
    }
    if (d.left > d.r * 1.5 && this.drops.length < o.max * 1.2) {        // leaves a small one behind, and is that much smaller
      const r = d.r * (0.14 + this.rnd() * 0.2);
      this.drops.push({ x: d.x + (this.rnd() - 0.5) * d.r * 0.5, y: d.y - d.r * 1.3 - r, r, v: 0, goal: 0, wait: 1, side: 0, left: 0, hit: 0, seed: this.rnd() });
      d.r = Math.sqrt(d.r * d.r - r * r); d.left = -this.rnd() * d.r * 2;
    }
  }
}
