/* The sky behind the 3D view (#418) and the weather in it (#419): the gradient of the hour as the background of the see-through canvas
 * (the renderer has alpha), stars at night, the moon as it is now (moon.js: its phase, where it stands, pale by day), clouds, the lawn tinted and the chips at
 * the top right (time and sunset, weather); phones have one short line at the bottom instead (#skyLine, #445). Costs nothing per frame:
 * the sky is CSS. What falls and shines over the picture in live mode (rain, drops on the glass, snow, fog, sunbeams) is drawn by
 * weatherfxui.js, it hears of the weather from here. The colours and texts come from sky.js (tested). */
import { sunNow, approxSun, skyColors, skyCss, starAlpha, milkyWay, groundTint, weatherId, weatherLook, weatherText, sunText, shortSkyText, skyTimeOf, skyDateOf } from './sky.js';
import { homeGeo, sunPosition, moonPosition, moonPhase, moonSpot, moonAlpha, moonText, PHASE_EMOJI } from './moon.js';
import { windMs, showFor, sunLayer } from './weatherfx.js';
import { initWeatherFx } from './weatherfxui.js';

const STAR_STEPS = 5, TILE = 640;

/** a tile of stars (seeded, the same every time), `alpha` how clearly they show: many faint ones, some clearer, a few bright ones with a
 *  soft glow, most white, some bluish or warm. Drawn sharp for the screen's pixels (tablets have two or more per CSS pixel). */
function drawStars(alpha) {
  const px = Math.min(2, window.devicePixelRatio || 1), c = document.createElement('canvas');
  c.width = c.height = Math.round(TILE * px);
  const g = c.getContext('2d'); g.scale(px, px);
  let seed = 11; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const tint = () => { const k = rnd(); return k < 0.16 ? '196,214,255' : k < 0.26 ? '255,230,196' : '255,255,255'; };
  const dot = (x, y, r, a, col) => { g.fillStyle = `rgba(${col},${a.toFixed(3)})`; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
  for (let i = 0; i < 330; i++) dot(rnd() * TILE, rnd() * TILE, 0.4 + rnd() * 0.4, alpha * (0.22 + rnd() * 0.4), tint());
  for (let i = 0; i < 70; i++) dot(rnd() * TILE, rnd() * TILE, 0.8 + rnd() * 0.5, alpha * (0.5 + rnd() * 0.45), tint());
  for (let i = 0; i < 12; i++) {
    const r = 5 + rnd() * 5, x = r + rnd() * (TILE - 2 * r), y = r + rnd() * (TILE - 2 * r), col = tint();   // the glow stays inside the tile
    const glow = g.createRadialGradient(x, y, 0, x, y, r);
    glow.addColorStop(0, `rgba(${col},${(0.4 * alpha).toFixed(3)})`); glow.addColorStop(1, `rgba(${col},0)`);
    g.fillStyle = glow; g.fillRect(x - r, y - r, 2 * r, 2 * r);
    dot(x, y, 1.2 + rnd() * 0.6, alpha, col);
  }
  return c.toDataURL();
}
/* the grey seas of the moon's face as seen from the north (x right, y down, in radii): Imbrium, Serenitatis, Tranquillitatis, Crisium,
 * Procellarum, Nubium, Fecunditatis */
const SEAS = [[-0.35, -0.38, 0.28, 0.22], [0.12, -0.33, 0.16, 0.14], [0.28, -0.05, 0.2, 0.16], [0.62, -0.25, 0.11, 0.09], [-0.55, 0, 0.25, 0.38],
  [-0.18, 0.38, 0.18, 0.13], [0.5, 0.18, 0.13, 0.15]];

/** the moon as a picture: the lit part as it is now (its edge an ellipse), its seas, at night the dark part faint (earthshine) and a soft
 *  glow (`night` 0..1). `size` the disc in CSS pixels, the picture three times as wide for the glow; `right` the lit side; `south` upside
 *  down (as it looks from the southern half of the earth) */
function drawMoon(fraction, right, alpha, night, size, south) {
  const px = Math.min(2, window.devicePixelRatio || 1), S = size * 3, c = document.createElement('canvas');
  c.width = c.height = Math.round(S * px);
  const g = c.getContext('2d'); g.scale(px, px);
  const cx = S / 2, cy = S / 2, r = size / 2, a = (k) => (k * alpha).toFixed(3);
  if (night > 0) {
    const gl = g.createRadialGradient(cx, cy, r * 0.9, cx, cy, S / 2);
    gl.addColorStop(0, `rgba(232,238,255,${a(0.3 * night * fraction)})`); gl.addColorStop(1, 'rgba(232,238,255,0)');
    g.fillStyle = gl; g.fillRect(0, 0, S, S);
    g.fillStyle = `rgba(74,82,104,${a(0.4 * night)})`; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill();
  }
  const k = 2 * fraction - 1;                                       // -1 new, 0 half, 1 full
  if (!right) { g.translate(S, 0); g.scale(-1, 1); }
  g.beginPath(); g.arc(cx, cy, r, -Math.PI / 2, Math.PI / 2, false);   // the lit half, then back along the edge of light and dark
  g.ellipse(cx, cy, r * Math.abs(k), r, 0, Math.PI / 2, k > 0 ? 1.5 * Math.PI : -Math.PI / 2, k < 0);
  g.closePath(); g.clip();
  g.setTransform(px, 0, 0, px, 0, 0);                               // the clip stays, the face is not mirrored
  const lit = g.createRadialGradient(cx - r * 0.2, cy - r * 0.2, 0, cx, cy, r);
  lit.addColorStop(0, `rgba(250,248,238,${a(1)})`); lit.addColorStop(1, `rgba(214,209,194,${a(1)})`);
  g.fillStyle = lit; g.fillRect(cx - r, cy - r, 2 * r, 2 * r);
  g.fillStyle = `rgba(150,150,142,${a(0.3)})`;
  SEAS.forEach(([x, y, w, h]) => { const f = south ? -1 : 1; g.beginPath(); g.ellipse(cx + f * x * r, cy + f * y * r, w * r, h * r, 0, 0, 7); g.fill(); });
  return c.toDataURL();
}
/** soft clouds in front of the gradient: lighter by day, dark grey at night */
function cloudLayers(cloud, elev) {
  const day = Math.max(0, Math.min(1, (elev + 6) / 14)), a = (0.25 + 0.4 * cloud).toFixed(2);
  const col = day > 0.5 ? '228,232,238' : day > 0.1 ? '150,140,160' : '40,46,60';
  return [[20, 8, 30, 14], [62, 4, 36, 16], [88, 14, 26, 12], [40, 18, 30, 10]].slice(0, cloud > 0.7 ? 4 : 3)
    .map(([x, y, w, h]) => `radial-gradient(ellipse ${w}% ${h}% at ${x}% ${y}%, rgba(${col},${a}), rgba(${col},0) 70%)`);
}

/** ctx: $, t, canvas, settings(), states(), isLive(), isHolo(), low() (fast performance mode), earthTint([r, g, b] | null), params (URLSearchParams),
 *  and what weatherfxui.js needs: camera, target(), north() (layout.north), phone (phone or tablet), resting(), covered() */
export function initSky(ctx) {
  const { $, t } = ctx;
  const stars = new Map(), moons = new Map();
  const fx = initWeatherFx({ $, canvas: ctx.canvas, params: ctx.params, camera: ctx.camera, target: ctx.target, north: ctx.north, low: ctx.phone, resting: ctx.resting, covered: ctx.covered });
  let lastCss = null, plain = null, lastTint = '', lastChips = '', lastLine = '';
  const fixed = () => {                     // ?skytime=21:30: the sky at that time today, ?skydate=2026-11-01 on that day (to try it out)
    const day = skyDateOf(ctx.params.get('skydate'), new Date());
    return skyTimeOf(ctx.params.get('skytime'), day || new Date()) || day;
  };
  const on = () => ctx.settings().sky !== 'off' && !ctx.isHolo();
  function starLayer(a) {
    const step = Math.round(a * STAR_STEPS);
    if (!step) return null;
    if (!stars.has(step)) stars.set(step, drawStars(step / STAR_STEPS));
    return `url(${stars.get(step)}) 0 0 / ${TILE}px ${TILE}px`;
  }
  /** the moon's layer in the sky, or null while it is under the horizon or hidden by clouds */
  function moonLayer(date, elev, cloud) {
    const geo = homeGeo(ctx.states(), date), phase = moonPhase(date), spot = moonSpot(moonPosition(date, geo.lat, geo.lon), phase, geo.lat);
    const alpha = spot.show ? Math.round(moonAlpha(elev, cloud, phase.fraction) * 20) / 20 : 0;
    if (!alpha) return { phase, css: null };
    const size = ctx.canvas.clientWidth < 700 ? 30 : 44, night = Math.round(Math.max(0, Math.min(1, -elev / 8)) * 10) / 10;
    const f = Math.round(phase.fraction * 40) / 40, key = [f, spot.right, alpha, night, size, geo.lat < 0].join('|');
    if (!moons.has(key)) { if (moons.size > 24) moons.clear(); moons.set(key, drawMoon(f, spot.right, alpha, night, size, geo.lat < 0)); }
    return { phase, css: `url(${moons.get(key)}) ${spot.x}% ${spot.y}% / ${size * 3}px ${size * 3}px no-repeat` };
  }
  function off() {
    if (lastCss !== null) { ctx.canvas.style.background = ''; lastCss = plain = null; }
    if (lastTint) { ctx.earthTint(null); lastTint = ''; }
    $('#skyChips').hidden = true; lastChips = '';
    line('');
    fx.set({ live: false });
  }
  /** the short line at the bottom of a phone (style.css shows it there only; the view buttons move up for it) */
  function line(text) {
    if (text === lastLine) return;
    const el = $('#skyLine');
    el.textContent = text; el.hidden = !text; document.body.classList.toggle('skyline', !!text); lastLine = text;
  }
  /** the weather entity's state and how it looks; nulls without one */
  function weather() {
    const states = ctx.states(), id = weatherId(states, ctx.settings().weatherEntity), s = id ? states[id] : null;
    return { s, look: s ? weatherLook(s.state) : null };
  }
  /** draw the sky for now; called each minute, on new states and when the settings or the mode change */
  function apply() {
    if (!on()) { off(); return; }
    const at = fixed(), date = at || new Date();
    const sun = at ? approxSun(date) : sunNow(ctx.states(), date);
    const { s: ws, look } = weather(), cloud = look?.cloud || 0;
    const sa = starAlpha(sun.elev, cloud), moon = moonLayer(date, sun.elev, cloud);   // the clouds in front, the moon, stars and Milky Way behind them
    const live = ctx.isLive(), wind = windMs(ws?.wx), shines = live && showFor(look?.key, wind, sun.elev).sun > 0;
    const layers = (withSun) => [...(cloud >= 0.3 ? cloudLayers(cloud, sun.elev) : []), withSun && sunLayer(sun.elev, ctx.canvas.clientWidth < 700 ? 13 : 19), moon.css, starLayer(sa), milkyWay(sa)].filter(Boolean);
    const colours = skyColors(sun.elev, sun.rising, cloud), css = skyCss(colours, layers(shines));
    plain = skyCss(colours, layers(false));
    if (css !== lastCss) { ctx.canvas.style.background = css; lastCss = css; }
    const tint = groundTint(sun.elev, cloud), tk = tint.join();
    if (tk !== lastTint) { ctx.earthTint(tint); lastTint = tk; }
    const lines = live ? [sunText(sun, date, t, PHASE_EMOJI[moon.phase.key]), moonText(moon.phase, t), weatherText(ws, t)].filter(Boolean) : [];
    const ck = lines.join('|');
    if (ck !== lastChips) {
      const box = $('#skyChips');
      box.replaceChildren(...lines.map((l) => { const d = document.createElement('div'); d.className = 'skyChip'; d.textContent = l; return d; }));
      box.hidden = !lines.length; lastChips = ck;
    }
    line(live ? shortSkyText(sun, date, ws, t, PHASE_EMOJI[moon.phase.key]) : '');
    const geo = homeGeo(ctx.states(), date);
    fx.set({ live, look, wind, elev: sun.elev, az: sunPosition(date, geo.lat, geo.lon).az, sky: [colours.top, colours.mid, colours.low], month: date.getMonth(), south: geo.lat < 0, fast: !!ctx.low() });
  }
  setInterval(apply, 60000);
  return { apply, on, fx, /** the sky without the sun, null when it is off */ css: () => plain };
}
