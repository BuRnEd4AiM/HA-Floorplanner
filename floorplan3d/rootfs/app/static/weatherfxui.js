/* Draws the weather over the 3D view (weatherfx.js decides what and how much): two canvases of their own in #wxFall, so the 3D picture itself
 * keeps resting while nothing happens in the house (frameloop.js).
 *   .wxSoft  fog, sunbeams (faint over the house) and lightning: a small 2D canvas stretched by the browser (a sixth of a big screen, finer on a phone, which
 *            makes as many pixels), a few frames a second
 *   .wxGl    rain, snow, hail and leaves in the space in front of the camera (they fall in the right perspective, also seen from above) and the
 *            drops on the glass, each a small lens that shows the picture behind it upside down. Only the pixels under a drop cost something
 * The sun itself is a layer of the sky behind the 3D view (sunLayer of weatherfx.js), so the house hides it; only its place is set here, in
 * the same frame the 3D view is drawn in. The level "simple" is the pattern moved by CSS as it was before; everything falls back to it without WebGL2 or when the context is lost.
 * Nothing is drawn while the page is hidden, covered by a page of the tab bar or not in live mode. Also the choices in ⚙ (#setWxFx,
 * #setWxGlass), kept in this browser. */
import * as THREE from './vendor/three.module.min.js';
import { headingOf } from './compass.js';
import { LEVELS, LEVEL_KEY, GLASS, GLASS_KEY, KINDS, COST, SLOW_FRAMES, GAP_MAX, pick, levelFor, tooSlow, showFor, drift, leafColours, sunView, sunColour, flashAt, flashGap, random, Glass } from './weatherfx.js';

const AIR = 24;                           // the air in front of the camera that is filled: a cube of this many metres
const MOST = { rain: 2600, snow: 2600, hail: 700, leaves: 70, gusts: 46 };
const SOFT_PX = 29000;                    // the pixels of the small canvas: a sixth of 1280 x 800, a third of a phone
const SHOT = 400, SHOT_MOVING = 100, SHOT_W = 320;   // the picture behind the drops: how often (ms), how wide (pixels)

/* what falls: a line from where a drop is to where it was a moment ago, as wide as `size`; a flake is a line without length */
const FALL_VERT = `#version 300 es
precision highp float;
layout(location = 0) in vec2 corner; layout(location = 1) in vec4 seed;
uniform mat4 uCam; uniform vec3 uMid, uOff, uTrail; uniform vec2 uView; uniform float uPx, uDpr, uSize, uLeast, uMost, uSway, uTime, uFar;
out vec2 vP; out float vA, vLen;
void main() {
  float quick = 1.0 + 0.25 * floor(seed.w * 3.0);                       // three speeds; quarters, so uOff can start again at 4 unseen
  vec3 rel = fract(seed.xyz + uOff * quick - uMid / ${AIR}.0) - 0.5;
  vec3 p = uMid + rel * ${AIR}.0;
  float turn = uTime * (0.5 + 0.1 * floor(seed.w * 9.0)) + seed.x * 6.283;
  p.xz += uSway * vec2(sin(turn), cos(turn * 2.0) * 0.6);
  vec4 a = uCam * vec4(p, 1.0), b = uCam * vec4(p - uTrail * quick, 1.0);
  gl_Position = vec4(2.0, 2.0, 2.0, 1.0); vP = vec2(0.0); vA = 0.0; vLen = 0.0;
  if (a.w < 0.6 || b.w < 0.6) return;
  vec2 pa = a.xy / a.w * uView * 0.5, pb = b.xy / b.w * uView * 0.5;    // screen pixels
  float wide = uSize * (0.7 + 0.6 * seed.y) * uPx / a.w, w = clamp(wide, uLeast * uDpr, uMost * uDpr);
  vec2 along = pb - pa; float len = length(along);
  vec2 dir = len > 0.01 ? along / len : vec2(0.0, 1.0), side = vec2(-dir.y, dir.x);
  vec2 at = mix(pa, pb, corner.y * 0.5 + 0.5) + side * corner.x * w + dir * corner.y * w;
  gl_Position = vec4(at / uView * 2.0, 0.0, 1.0);
  vLen = len / w; vP = vec2(corner.x, mix(-1.0, vLen + 1.0, corner.y * 0.5 + 0.5));
  vec3 edge = 1.0 - smoothstep(0.4, 0.5, abs(rel));
  vA = edge.x * edge.y * edge.z * smoothstep(0.6, 2.4, a.w) * (1.0 - smoothstep(uFar * 0.85, uFar * 1.1, a.w))
     * clamp(wide / (uLeast * uDpr), 0.3, 1.0) * (0.55 + 0.45 * seed.z);
}`;
const FALL_FRAG = `#version 300 es
precision mediump float;
in vec2 vP; in float vA, vLen; uniform vec3 uCol; uniform float uAlpha, uSoft; out vec4 o;
void main() {
  float d = length(vec2(vP.x, vP.y - clamp(vP.y, 0.0, vLen)));
  float a = vA * uAlpha * (1.0 - smoothstep(uSoft, 1.0, d)) * (vLen > 1.0 ? 1.0 - 0.75 * clamp(vP.y / vLen, 0.0, 1.0) : 1.0);
  o = vec4(uCol * a, a);
}`;
/* leaves: small tumbling cards in the same air */
const LEAF_VERT = `#version 300 es
precision highp float;
layout(location = 0) in vec2 corner; layout(location = 1) in vec4 seed;
uniform mat4 uCam; uniform vec3 uMid, uOff, uLeaf[3]; uniform float uTime, uFar;
out vec2 vP; out vec3 vCol; out float vA;
void main() {
  float quick = 1.0 + 0.25 * floor(seed.w * 3.0);
  vec3 rel = fract(seed.xyz + uOff * quick - uMid / ${AIR}.0) - 0.5;
  vec3 p = uMid + rel * ${AIR}.0;
  float a = uTime * (1.5 + 3.0 * seed.x) + seed.y * 6.283, b = uTime * (1.0 + 2.0 * seed.z) + seed.x * 6.283;
  p.y += 0.5 * sin(b * 0.7);
  vec3 u = vec3(cos(a), sin(a) * cos(b), sin(a) * sin(b)), v = vec3(-sin(a), cos(a) * cos(b), cos(a) * sin(b));
  gl_Position = uCam * vec4(p + (u * corner.x * 0.55 + v * corner.y) * (0.07 + 0.07 * seed.z), 1.0);
  vP = corner; vCol = uLeaf[int(seed.w * 2.99)] * (0.7 + 0.3 * abs(sin(b)));
  vec3 edge = 1.0 - smoothstep(0.4, 0.5, abs(rel));
  vA = edge.x * edge.y * edge.z * smoothstep(1.0, 3.0, gl_Position.w) * (1.0 - smoothstep(uFar, uFar * 1.3, gl_Position.w));
}`;
const LEAF_FRAG = `#version 300 es
precision mediump float;
in vec2 vP; in vec3 vCol; in float vA; uniform float uAlpha, uLight; out vec4 o;
void main() {
  float rim = (1.0 - vP.y * vP.y) * (0.95 - 0.25 * vP.y), a = vA * uAlpha * (1.0 - smoothstep(rim - 0.15, rim, abs(vP.x)));
  o = vec4(vCol * uLight * (1.0 - 0.25 * (1.0 - smoothstep(0.0, 0.12, abs(vP.x)))) * a, a);
}`;
/* drops on the glass: drop = x, y, radius (CSS pixels), how stretched; more = seed, splash (1..0), opacity */
const GLASS_VERT = `#version 300 es
precision highp float;
layout(location = 0) in vec2 corner; layout(location = 1) in vec4 drop; layout(location = 2) in vec4 more;
uniform vec2 uPane;
out vec2 vP; out vec2 vMid; out vec4 vMore; out float vR, vS;
void main() {
  float room = 1.15 + 0.5 * step(0.001, more.y);
  vP = corner * vec2(room, room); vP.y = vP.y < 0.0 ? vP.y * (1.0 + drop.w) : vP.y;
  vec2 at = drop.xy + vP * drop.z;
  gl_Position = vec4(at.x / uPane.x * 2.0 - 1.0, 1.0 - at.y / uPane.y * 2.0, 0.0, 1.0);
  vMid = drop.xy / uPane; vMore = more; vR = drop.z; vS = drop.w;
}`;
const GLASS_FRAG = `#version 300 es
precision highp float;
in vec2 vP; in vec2 vMid; in vec4 vMore; in float vR, vS; uniform sampler2D uBack; uniform float uLight, uDpr; out vec4 o;
void main() {
  vec2 q = vP;
  if (q.y < 0.0) { q.y /= 1.0 + vS; q.x /= 1.0 - 0.5 * min(1.0, vS) * q.y * q.y; }     // a running drop is pointed at the top
  float turn = atan(q.y, q.x), s = vMore.x * 6.283;
  float land = vMore.y, size = 1.0 - 0.35 * land * sin(land * 9.0);
  float bend = 1.0 + 0.07 * sin(turn * 2.0 + s) + 0.05 * sin(turn * 3.0 + s * 2.7), d = length(q) / size * bend;   // never quite round
  float aa = 1.2 / max(1.0, vR * uDpr), core = 1.0 - smoothstep(1.0 - aa, 1.0 + aa * 0.3, d);
  float big = smoothstep(1.0, 3.2, vR);
  vec2 look = clamp(vMid - q * (0.35 + 0.65 * d * d) * vec2(0.16, 0.24), 0.01, 0.99);   // a lens: the picture behind it upside down
  vec3 col = textureLod(uBack, look, 1.5).rgb;
  col = col * (1.1 - 0.55 * smoothstep(0.55, 1.0, d) * (0.75 - 0.4 * q.y)) + 0.05 * uLight;
  col += uLight * (0.75 * (1.0 - smoothstep(0.05, 0.3, length(q - vec2(-0.34, -0.42)))) + 0.22 * smoothstep(0.3, 0.85, q.y) * (1.0 - smoothstep(0.75, 1.0, d)));
  float a = core * mix(0.42, 0.95, big) * vMore.z;
  float fresh = max(0.0, 2.0 * land - 1.0);                                             // only a new drop has a ring, not one that another joins (0.5)
  float ring = fresh * 0.32 * (1.0 - smoothstep(0.0, 0.1, abs(length(vP) * bend - 0.95 - 0.4 * (1.0 - fresh)))) * (1.0 - core);
  o = vec4(min(col, 1.0) * a + vec3(ring) * (0.4 + 0.6 * uLight), a + ring);
}`;

/** WebGL2 for the canvas with the four programs; throws when something is missing */
function openGl(canvas) {
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: false, depth: false, stencil: false, premultipliedAlpha: true, powerPreference: 'low-power' });
  if (!gl) throw new Error('no WebGL2');
  const program = (vert, frag) => {
    const p = gl.createProgram();
    for (const [type, src] of [[gl.VERTEX_SHADER, vert], [gl.FRAGMENT_SHADER, frag]]) {
      const s = gl.createShader(type);
      gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(p, s);
    }
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(`shader: ${gl.getProgramInfoLog(p)}`);
    const at = {};
    return { p, u: (name) => (name in at ? at[name] : (at[name] = gl.getUniformLocation(p, name))) };
  };
  const fall = program(FALL_VERT, FALL_FRAG), leaf = program(LEAF_VERT, LEAF_FRAG), glass = program(GLASS_VERT, GLASS_FRAG);
  const buffer = (data, use) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, use); return b; };
  const quad = buffer(new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW), rnd = random(23);
  const seeds = buffer(Float32Array.from({ length: MOST.rain * 4 }, rnd), gl.STATIC_DRAW);
  const most = Math.ceil(COST.full.glass * 1.3), data = new Float32Array(most * 8), drops = buffer(data, gl.DYNAMIC_DRAW);
  /** the corners for every instance, then its own numbers from `buf`: `n` times four */
  const setup = (buf, n) => {
    const v = gl.createVertexArray(); gl.bindVertexArray(v);
    gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    for (let i = 1; i <= n; i++) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, gl.FLOAT, false, n * 16, (i - 1) * 16); gl.vertexAttribDivisor(i, 1); }
    return v;
  };
  const air = setup(seeds, 1), pane = setup(drops, 2), back = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, back);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([120, 130, 145, 255]));
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.clearColor(0, 0, 0, 0);
  return { gl, fall, leaf, glass, air, pane, drops, data, most };
}

/** clouds of fog that go on seamlessly to the right (a grey tile, its opacity is the fog) */
function drawFog() {
  const W = 256, H = 128, c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d'), img = g.createImageData(W, H), rnd = random(41), grids = [4, 8, 16, 32].map((n) => ({ n, v: Float32Array.from({ length: n * n }, rnd) }));
  const smooth = (t) => t * t * (3 - 2 * t);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    let sum = 0, part = 0.5;
    for (const { n, v } of grids) {
      const fx = (x / W) * n, fy = (y / H) * n, i = Math.floor(fx), j = Math.floor(fy), a = smooth(fx - i), b = smooth(fy - j);
      const at = (p, q) => v[(q % n) * n + (p % n)];
      sum += part * ((at(i, j) * (1 - a) + at(i + 1, j) * a) * (1 - b) + (at(i, j + 1) * (1 - a) + at(i + 1, j + 1) * a) * b); part /= 2;
    }
    const k = (y * W + x) * 4;
    img.data[k] = img.data[k + 1] = img.data[k + 2] = 255; img.data[k + 3] = 255 * Math.max(0, Math.min(1, (sum - 0.3) * 2.2));
  }
  g.putImageData(img, 0, 0);
  return c;
}
/** a wheel of beams around the middle in the colour `col`, some wide and some narrow, gone at the rim */
function drawBeams(seed, col) {
  const S = 384, SOFT = 7, c = document.createElement('canvas'); c.width = c.height = S;   // SOFT: wedges in each other instead of a blur (Safari has none)
  const g = c.getContext('2d'), rnd = random(seed);
  g.translate(S / 2, S / 2);
  for (let i = 0; i < 20; i++) {
    const a = rnd() * 6.283, w = 0.02 + 0.13 * rnd() ** 2, far = S * (0.32 + rnd() * 0.17), fade = g.createRadialGradient(0, 0, 0, 0, 0, far);
    const k = (0.28 + rnd() * 0.42) / SOFT;
    fade.addColorStop(0, `rgba(${col},${k})`); fade.addColorStop(0.35, `rgba(${col},${k * 0.5})`); fade.addColorStop(1, `rgba(${col},0)`);
    g.fillStyle = fade;
    for (let j = 1; j <= SOFT; j++) { const half = (w * j) / SOFT; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, far, a - half, a + half); g.closePath(); g.fill(); }
  }
  return c;
}
/** a tile of falling rain (streaks) or snow (flakes) for the level "simple" */
function drawTile(kind, heavy) {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d'), rnd = random(kind === 'snow' ? 5 : 3);
  const n = kind === 'snow' ? (heavy ? 90 : 55) : (heavy ? 130 : 70);
  for (let i = 0; i < n; i++) {
    const x = rnd() * 256, y = rnd() * 256;
    if (kind === 'snow') {
      g.fillStyle = `rgba(255,255,255,${0.5 + rnd() * 0.45})`; g.beginPath(); g.arc(x, y, 1 + rnd() * 1.8, 0, 7); g.fill();
    } else {
      const len = 12 + rnd() * 14;
      g.strokeStyle = `rgba(215,228,245,${0.22 + rnd() * 0.3})`; g.lineWidth = 1;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x - len * 0.15, y + len); g.stroke();
    }
  }
  return c.toDataURL();
}

const NOTHING = { live: false, look: null, wind: 0, elev: 0, az: 180, sky: ['#8aa0b8', '#a0b0c0', '#b8c4d0'], month: 0, south: false, fast: false };

/** ctx: $, canvas (the 3D view), params, camera, target() (what the camera looks at), north() (which way the top of the plan looks), low (phone, tablet), resting() (nobody touched the
 *  screen for a while), covered() (another page over the picture) */
export function initWeatherFx(ctx) {
  const { $ } = ctx, host = $('#wxFall'), tiles = new Map(), camera = ctx.camera;
  const load = (key) => { try { return localStorage.getItem(key); } catch { return null; } };
  const keep = (key, v, usual) => { try { if (v === usual) localStorage.removeItem(key); else localStorage.setItem(key, v); } catch { /* not kept */ } };
  const calm = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  let choice = pick(LEVELS, ctx.params.get('wxfx'), load(LEVEL_KEY), 'auto'), drops = pick(Object.keys(GLASS), ctx.params.get('wxglass'), load(GLASS_KEY), 'normal');
  let want = NOTHING, show = showFor(''), level = 'off', weak = 0, noGl = false, running = 0;
  const cur = Object.fromEntries(KINDS.map((k) => [k, 0]));             // how much is drawn now: it comes and goes softly
  let G = null, glCanvas = null, soft = null, fogTile = null, beams = null, back = null, house = null;
  let pane = new Glass(), size = { w: 0, h: 0 }, last = 0, lastSoft = 0, softClear = true, coarse = 6, shotAt = -Infinity, time = 0, frames = 0;
  let gaps = [], tick = 0, flashIn = 4, flashOn = -1, wind = 0;
  const off = { rain: [0, 0, 0], snow: [0, 0, 0], hail: [0, 0, 0], leaves: [0, 0, 0], gusts: [0, 0, 0] };
  const cam = new THREE.Matrix4(), camWas = new THREE.Matrix4(), mid = new THREE.Vector3(), ahead = new THREE.Vector3();
  const rnd = random(97), seen = new THREE.Matrix4();
  let at = { x: 0, y: 0, show: 0, warm: 0 }, box = { x: 0, y: 0, w: 1, h: 1 }, turned = true, houseAt = -Infinity;   // the sun; the 3D view in #wxFall
  const placed = {};

  const inAir = () => cur.rain + cur.snow + cur.hail + cur.leaves > 0.004;
  const gone = () => !inAir() && !pane.drops.length && cur.fog + cur.sun < 0.004 && !show.flash && flashOn < 0 && KINDS.every((k) => !show[k]);

  function closeGl() {
    if (!G) return;
    const g = G; G = null;
    glCanvas.remove(); glCanvas = null; g.gl.getExtension('WEBGL_lose_context')?.loseContext();
  }
  /** the canvas of the falling things, made when the first one falls */
  function needGl() {
    if (G || noGl) return !!G;
    glCanvas = document.createElement('canvas'); glCanvas.className = 'wxGl';
    try { G = openGl(glCanvas); } catch (err) { console.warn('weather effects: the simple ones instead.', err.message); noGl = true; glCanvas = null; choose(); return false; }
    glCanvas.addEventListener('webglcontextlost', () => { if (G) { G = null; glCanvas.remove(); glCanvas = null; noGl = true; choose(); } });
    host.append(glCanvas); resize();
    return true;
  }
  function needSoft() {
    if (soft) return;
    const c = document.createElement('canvas'); c.className = 'wxSoft';
    soft = c.getContext('2d'); host.prepend(c); resize();
  }
  function resize() {
    size = { w: host.clientWidth, h: host.clientHeight }; turned = true;
    box = { x: ctx.canvas.offsetLeft - host.offsetLeft, y: ctx.canvas.offsetTop - host.offsetTop, w: Math.max(1, ctx.canvas.clientWidth), h: Math.max(1, ctx.canvas.clientHeight) };
    if (glCanvas) { const k = Math.min(window.devicePixelRatio || 1, COST[level]?.dpr || 1); glCanvas.width = Math.max(1, Math.round(size.w * k)); glCanvas.height = Math.max(1, Math.round(size.h * k)); }
    if (soft) {
      coarse = Math.min(6, Math.max(2, Math.sqrt((size.w * size.h) / SOFT_PX)));
      soft.canvas.width = Math.max(1, Math.ceil(size.w / coarse)); soft.canvas.height = Math.max(1, Math.ceil(size.h / coarse)); softClear = true;
    }
  }
  if (typeof ResizeObserver === 'function') { const o = new ResizeObserver(resize); o.observe(host); o.observe(ctx.canvas); }

  /** the sun to its place in the sky: with the camera, the hour and the north of the plan */
  function placeSun() {
    const sun = cur.sun;
    if (sun > 0.004) {
      const p = camera.position, o = ctx.target(), dx = p.x - o.x, dz = p.z - o.z;
      const next = sunView({ az: want.az, elev: want.elev }, { heading: headingOf(dx, dz) + (ctx.north?.() || 0), pitch: (Math.atan2(p.y - o.y, Math.hypot(dx, dz)) * 180) / Math.PI });
      if (Math.abs(next.x - at.x) + Math.abs(next.y - at.y) > 0.02 || next.show !== at.show) turned = true;
      at = next;
    }
    const a = sun > 0.004 ? at.show * Math.min(1, sun * 1.7) : 0, far = Math.hypot(box.w, box.h) * 0.55;
    const set = { '--sun-a': a.toFixed(3), ...(a && { '--sun-x': `${((at.x / 100) * box.w).toFixed(1)}px`, '--sun-y': `${((at.y / 100) * box.h).toFixed(1)}px`, '--sun-far': `${Math.round(far)}px` }) };
    for (const [k, v] of Object.entries(set)) if (placed[k] !== v) { ctx.canvas.style.setProperty(k, v); placed[k] = v; }
  }
  /** what the house covers of the sky (small, in the colour of warm light), read right after the 3D view was drawn */
  function takeHouse(now) {
    const still = seen.equals(camera.matrixWorld), wait = still ? SHOT : 1000 / (COST[level]?.soft || 12);
    if (cur.sun < 0.004 || !soft || now - houseAt < wait) return;
    houseAt = now; seen.copy(camera.matrixWorld);
    house ||= document.createElement('canvas').getContext('2d');
    const { width: W, height: H } = soft.canvas;
    if (house.canvas.width !== W || house.canvas.height !== H) { house.canvas.width = W; house.canvas.height = H; }
    house.globalCompositeOperation = 'copy'; house.drawImage(ctx.canvas, box.x / coarse, box.y / coarse, box.w / coarse, box.h / coarse);
    house.globalCompositeOperation = 'source-in'; house.fillStyle = 'rgb(255,206,128)'; house.fillRect(0, 0, W, H);
    if (!still) turned = true;
  }

  /** the level for now, and what is on the page for it */
  function choose() {
    const was = level;
    level = levelFor(choice, { fast: want.fast, low: ctx.low, calm, weak, gl: !noGl });
    show = want.live ? showFor(want.look?.key, want.wind, want.elev) : showFor('');
    const look = want.live ? want.look : null, drawn = !!COST[level], tile = level === 'simple' && look?.fall ? `${look.fall}${look.heavy ? '+' : ''}` : '';
    if (!drawn || !want.live) stop();
    else if (level !== was) resize();
    const any = drawn && want.live && !gone();
    host.hidden = !tile && !any;
    if (tile && !tiles.has(tile)) tiles.set(tile, drawTile(look.fall, look.heavy));
    if (tile) host.style.setProperty('--fall', `url(${tiles.get(tile)})`);
    const still = want.fast || (calm && choice === 'auto');
    host.className = [look?.fall, look?.fall && look.heavy && 'heavy', tile && still && 'still', drawn && 'drawn'].filter(Boolean).join(' ');
    if (any && !running) { last = tick = 0; gaps = []; running = requestAnimationFrame(frame); }
    const row = $('#setWxGlass')?.closest('.row');
    if (row) row.hidden = level === 'simple' || level === 'off';
  }
  function stop() {
    if (running) cancelAnimationFrame(running);
    running = 0; closeGl(); pane = new Glass(); flashOn = -1;
    soft?.canvas.remove(); soft = null;
    for (const k of KINDS) cur[k] = 0;
    house = null; placeSun();
  }

  /** a screen that cannot keep up while the camera stands: one step down (only with the choice "auto") */
  function measure(now) {
    const gap = tick ? now - tick : 0;
    tick = now;
    if (choice !== 'auto' || !gap || gap > GAP_MAX || !cam.equals(camWas)) return;
    gaps.push(gap);
    const slow = tooSlow(gaps, level);
    if (slow) { weak++; choose(); }
    if (gaps.length >= SLOW_FRAMES) gaps = [];
  }

  function frame(now) {
    running = requestAnimationFrame(frame);
    if (document.hidden || ctx.covered()) { tick = last = 0; return; }
    measure(now);
    const c = COST[level];
    if (!c || !running) return;
    if (last && now - last < 1000 / (ctx.resting() ? c.idleFps : c.fps) - 4) return;
    const dt = last ? Math.min(0.1, (now - last) / 1000) : 0.016;
    last = now; time += dt; frames++;
    for (const k of KINDS) { const d = show[k] - cur[k]; cur[k] = Math.abs(d) < 0.004 ? show[k] : cur[k] + d * Math.min(1, dt * 1.6); }
    wind += (want.wind - wind) * Math.min(1, dt);
    const gust = wind * (1 + 0.35 * Math.sin(time * 0.7) * Math.sin(time * 0.23 + 1));
    placeSun(); drawSoft(now, dt, c);
    if ((inAir() || pane.drops.length) && needGl()) drawGl(dt, gust, c);
    else if (G) closeGl();
    if (gone()) { stop(); host.hidden = true; }
  }

  function drawSoft(now, dt, c) {
    if (flashOn >= 0) { flashOn += dt; if (flashAt(flashOn) < 0.01 && flashOn > 0.2) flashOn = -1; }
    else if (show.flash && (flashIn -= dt) <= 0) { flashOn = 0; flashIn = flashGap(rnd()); }
    const fog = cur.fog, sun = cur.sun, flash = flashOn >= 0 ? flashAt(flashOn) : 0, any = fog + sun + flash > 0.004;
    if (!any && softClear) return;
    const slow = fog < 0.004 && sun === show.sun;                         // only the beams, turning too slowly for more frames to show
    if (!flash && !turned && now - lastSoft < 1000 / (slow ? c.soft * 0.3 : c.soft)) return;
    lastSoft = now; turned = false; needSoft();
    const g = soft, W = g.canvas.width, H = g.canvas.height, day = Math.max(0, Math.min(1, (want.elev + 6) / 14));
    g.clearRect(0, 0, W, H); softClear = !any;
    if (sun * at.show > 0.004) {
      const x = (box.x + (at.x / 100) * box.w) / coarse, y = (box.y + (at.y / 100) * box.h) / coarse, far = Math.hypot(W, H), col = sunColour(want.elev), k = sun * at.show;
      if (beams?.col !== col) beams = { col, wheels: [drawBeams(5, col), drawBeams(17, col)] };
      beams.wheels.forEach((b, i) => {
        g.save(); g.globalAlpha = k * (0.62 + 0.24 * Math.sin(time * (0.31 + 0.12 * i) + i * 2)); g.translate(x, y); g.rotate((i ? -1 : 1) * time * 0.012 + i);
        g.drawImage(b, -far, -far, far * 2, far * 2); g.restore();
      });
      if (house) { g.save(); g.globalCompositeOperation = 'destination-out'; g.globalAlpha = 0.72; g.drawImage(house.canvas, 0, 0); g.restore(); }   // the house stands in front: only a hint of them there
    }
    if (sun * at.warm > 0.004 && house) { g.globalAlpha = 0.13 * sun * at.warm; g.drawImage(house.canvas, 0, 0); g.globalAlpha = 1; }   // from behind the camera it shines onto the house
    if (fog > 0.004) {
      fogTile ||= drawFog();
      const clouds = g.createPattern(fogTile, 'repeat');
      const v = (3 + Math.min(12, wind * 1.5)) * (6 / coarse);          // as fast on every screen
      [[1.7, 1, 0.55, 0], [1.15, -0.6, 0.45, 0.35]].forEach(([k, way, a, up]) => {
        const w = Math.max(W, H * 1.5) * k, h = H * 1.25;
        g.save(); g.globalAlpha = a * fog; g.translate((time * v * way) % w, -h * up * 0.3); g.scale(w / fogTile.width, h / fogTile.height);
        g.fillStyle = clouds; g.fillRect(-2 * fogTile.width, 0, 4 * fogTile.width, 2 * fogTile.height); g.restore();   // a pattern: no seam between two tiles
      });
      g.globalAlpha = 0.16 * fog; g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); g.globalAlpha = 1;
      g.globalCompositeOperation = 'source-atop'; g.fillStyle = `rgb(${[92, 99, 112].map((n, i) => Math.round(n + ([226, 231, 236][i] - n) * day)).join()})`; g.fillRect(0, 0, W, H);
      g.globalCompositeOperation = 'source-over';
    }
    if (flash > 0.004) {
      const f = g.createRadialGradient(W * 0.62, 0, 0, W * 0.62, 0, Math.hypot(W, H));
      f.addColorStop(0, `rgba(226,234,255,${(0.6 * flash).toFixed(3)})`); f.addColorStop(1, `rgba(196,210,255,${(0.14 * flash).toFixed(3)})`);
      g.fillStyle = f; g.fillRect(0, 0, W, H);
    }
  }

  function drawGl(dt, gust, c) {
    const { gl, fall, leaf, glass } = G, w = glCanvas.width, h = glCanvas.height, dpr = w / Math.max(1, size.w);
    const light = Math.max(0, Math.min(1, (want.elev + 8) / 16)), side = drift(gust);
    gl.viewport(0, 0, w, h); gl.clear(gl.COLOR_BUFFER_BIT);
    camWas.copy(cam); cam.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    camera.getWorldDirection(ahead); mid.copy(camera.position).addScaledVector(ahead, AIR * 0.45);
    const far = Math.max(5, camera.position.distanceTo(ctx.target())), px = h * 0.5 * camera.projectionMatrix.elements[5];
    /** one kind on its way: v metres per second */
    const move = (kind, v) => { v.forEach((m, i) => { off[kind][i] = (off[kind][i] + (m * dt) / AIR) % 4; }); return off[kind]; };
    if (inAir()) {
      gl.bindVertexArray(G.air);
      const air = (p, kind, v, set, col) => {
        gl.useProgram(p.p);
        gl.uniformMatrix4fv(p.u('uCam'), false, cam.elements); gl.uniform3f(p.u('uMid'), mid.x, mid.y, mid.z); gl.uniform3fv(p.u('uOff'), move(kind, v));
        if (p === fall) gl.uniform2f(p.u('uView'), w, h);
        for (const [k, x] of Object.entries({ uTime: time % 628.318, uFar: far, ...set })) gl.uniform1f(p.u(k), x);
        if (col) gl.uniform3fv(p.u('uCol'), col);
      };
      const draw = (kind, much) => gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, Math.round(MOST[kind] * c.air * much));
      const line = (v, s) => gl.uniform3f(fall.u('uTrail'), v[0] * s, v[1] * s, v[2] * s);
      const base = { uPx: px, uDpr: dpr, uSway: 0 }, grey = 0.5 + 0.38 * light;
      if (cur.rain > 0.004) {
        const v = [side, -8.5 - 2 * cur.rain, side * 0.35];
        air(fall, 'rain', v, { ...base, uSize: 0.004, uLeast: 0.55, uMost: 1.5, uAlpha: 0.4 + 0.18 * cur.rain, uSoft: 0.1 }, [grey, grey * 1.04, grey * 1.12]);
        line(v, 0.026 + 0.012 * cur.rain); draw('rain', cur.rain);
      }
      if (cur.hail > 0.004) {
        const v = [side * 0.5, -13, side * 0.2];
        air(fall, 'hail', v, { ...base, uSize: 0.014, uLeast: 0.9, uMost: 5, uAlpha: 0.85, uSoft: 0.5 }, [grey * 1.12, grey * 1.13, grey * 1.14]);
        line(v, 0.006); draw('hail', cur.hail);
      }
      if (cur.snow > 0.004) {
        const v = [side * 0.55, -1.15 - 0.08 * gust, side * 0.2];
        air(fall, 'snow', v, { ...base, uSize: 0.03, uLeast: 1, uMost: 11, uAlpha: 0.92, uSoft: 0.1, uSway: 0.22 }, [0.62 + 0.38 * light, 0.65 + 0.35 * light, 0.74 + 0.26 * light]);
        line(v, 0); draw('snow', cur.snow);
      }
      if (cur.leaves > 0.004) {
        const v = [4 + side, -0.9, 1.2 + side * 0.3];
        air(fall, 'gusts', v.map((m) => m * 1.6), { ...base, uSize: 0.012, uLeast: 0.5, uMost: 2, uAlpha: 0.13, uSoft: 0, uSway: 0.4 }, [grey * 1.1, grey * 1.13, grey * 1.15]);
        line(v, 0.28); draw('gusts', cur.leaves);
        air(leaf, 'leaves', v, { uAlpha: Math.min(1, cur.leaves * 1.4), uLight: 0.35 + 0.65 * light });
        gl.uniform3fv(leaf.u('uLeaf'), leafColours(want.month, want.south).flat()); draw('leaves', cur.leaves);
      }
    }
    const more = GLASS[drops];
    if (!more) pane.drops = [];
    else pane.step(dt, { w: size.w, h: size.h, rain: cur.rain < 0.02 ? 0 : cur.rain, more, wind: Math.min(1, side / 7), max: Math.round(c.glass * Math.min(1, more) * (more > 1 ? 1 : 0.85)) });
    const n = Math.min(pane.drops.length, G.most);
    if (!n) return;
    for (let i = 0; i < n; i++) {
      const d = pane.drops[i];
      G.data.set([d.x, d.y, d.r, Math.min(1.1, d.v / 130), d.seed, d.hit, Math.min(1, (d.r - 0.6) * 2), 0], i * 8);
    }
    gl.useProgram(glass.p); gl.bindVertexArray(G.pane); gl.bindBuffer(gl.ARRAY_BUFFER, G.drops); gl.bufferSubData(gl.ARRAY_BUFFER, 0, G.data, 0, n * 8);
    gl.uniform2f(glass.u('uPane'), size.w, size.h); gl.uniform1f(glass.u('uLight'), 0.4 + 0.6 * light); gl.uniform1f(glass.u('uDpr'), dpr);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n);
  }

  /** right after the 3D view was drawn (its pixels are only there then): the sun with it, and a small picture of it with the sky behind, for the drops */
  function shot(now) {
    if (cur.sun > 0.004) { placeSun(); takeHouse(now); }
    if (!G || !pane.drops.length || now - shotAt < (cam.equals(camWas) ? SHOT : SHOT_MOVING)) return;
    shotAt = now;
    const w = SHOT_W, h = Math.max(1, Math.round((SHOT_W * size.h) / Math.max(1, size.w)));
    back ||= document.createElement('canvas').getContext('2d');
    if (back.canvas.width !== w || back.canvas.height !== h) { back.canvas.width = w; back.canvas.height = h; }
    const sky = back.createLinearGradient(0, 0, 0, h);
    want.sky.forEach((col, i) => sky.addColorStop([0, 0.55, 1][i], col));
    back.fillStyle = sky; back.fillRect(0, 0, w, h); back.drawImage(ctx.canvas, 0, 0, w, h);
    const { gl } = G;
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, back.canvas); gl.generateMipmap(gl.TEXTURE_2D);
  }

  /** a choice in ⚙: used at once, kept in this browser */
  const wire = (id, value, usual, key, use) => {
    const sel = $(id);
    if (!sel) return;
    sel.value = value;
    sel.addEventListener('change', () => { keep(key, sel.value, usual); use(sel.value); choose(); });
  };
  wire('#setWxFx', choice, 'auto', LEVEL_KEY, (v) => { choice = v; weak = 0; });
  wire('#setWxGlass', drops, 'normal', GLASS_KEY, (v) => { drops = v; });

  return {
    /** the weather now: see NOTHING; look: weatherLook of sky.js, wind in m/s, az: where the sun stands, sky: three colours from the top down */
    set(next) { want = { ...NOTHING, ...next }; choose(); },
    shot,
    /** for the tests and the performance display */
    info: () => ({ choice, level, drops, running: !!running, frames, glass: pane.drops.length, runs: pane.drops.filter((d) => d.v > 5).length, gl: !!G, now: { ...cur }, flash: flashOn, weak, sun: { ...at } }),
  };
}
