/* Die Bilder der vierten Antwort auf #786 (5.40.0, 2026-11-30): Marios Speicher, wie er ihn jetzt zeichnet; gebaut nach den
 * Beispielbildern in docs/ideen-5.40 (dort steht auch, was das Skript nachbaut). Diesmal die echte Version: die Decke wird vom Programm
 * an den Schrägen abgeschnitten.
 *   cd demo && npm ci && node build.mjs && cd ..
 *   node docs/antworten/786/4/make_pictures.js <ordner>          (PNG; danach JPG mit Pillow)
 * (Kopf von docs/ideen-5.40/make_pictures.cjs:) Beispielbilder für docs/ideen-5.40 (2026-11-30): Marios Speicher (#786, 30.11.: „es gibt noch eine Betondecke über dem Dachgeschoß,
 * aber nur auf der einen Seite, wo nicht das Treppenhaus sitzt … sodass der hintere Teil offen bleibt … rechts und links des
 * Treppenhauses die Betondecke ca. 1 m hinausragt“). Sein Reihenhaus wie in docs/antworten/786/2 (6 × 11 m, Keller bis Dachstuhl,
 * Kniestock 1 m), dazu ein Treppenhaus hinten in der Mitte und auf der Etage „Dachstuhl“ ein Raum „Speicher“ dort, wo die Decke ist.
 * HEUTE: die Decke liegt auf der Höhe des Dachstuhls über das ganze gezeichnete Stück und ragt vorne durch das Dach.
 * NEU (nur fürs Foto nachgestellt): die Decke ist an den Dachschrägen abgeschnitten, hinten bleibt es offen bis unters Dach.
 *   cd demo && npm ci && node build.mjs && cd ..
 *   node docs/ideen-5.40/make_pictures.cjs <ordner>
 *   python3 docs/ideen-5.40/to_jpg.py <ordner> docs/ideen-5.40 */
const { chromium } = require('playwright');
const path = require('path');
const OUT = process.argv[2] || __dirname;
const DEMO = 'file://' + path.resolve(__dirname, '../../../../demo/floorplan3d-demo.html') + '?debug=1&skytime=13:00&mode=edit';

const D = 11, W = 6, PITCH = 40, KNEE = 1.0;
function ring(p, z1, ops = {}, h = 2.6) {
  const s = [[[0, 0], [W, 0]], [[W, 0], [W, z1]], [[W, z1], [0, z1]], [[0, z1], [0, 0]]];
  return s.map(([a, b], i) => ({ id: p + i, a, b, thickness: 0.3, height: h, openings: ops[i] || [] }));
}
const win = (id, pos, o = {}) => ({ id, type: 'window', style: 'double', pos, width: 1.2, height: 1.3, sill: 0.9, ...o });
const kw = (id, pos) => win(id, pos, { width: 1.0, height: 0.5, sill: 1.9 });
const room = (id, name, z0, z1) => ({ id, name, points: [[0, z0], [W, z0], [W, z1], [0, z1]] });
const fl = (id, name, kind, walls, rooms, more = {}) => ({ id, name, kind, walls, rooms, devices: [], blocks: [], stairs: [], holes: [], ...more });
// the stairwell: a straight stair from the Obergeschoss up into the Dachgeschoss, at the back in the middle (x 2.5 … 3.5, z 6 … 9)
const stair = { id: 'tr', name: 'Treppe', type: 'straight', x: 3.0, z: 6.0, rot: 0, w: 1.0, tread: 0.25, turn: 'right', dir: 'up' };
// where the concrete ceiling is: the front part up to the stairwell, and 1 m on both sides beside it
const CEIL = [[0, 0], [W, 0], [W, 6], [4.5, 6], [4.5, 9], [3.5, 9], [3.5, 6], [2.5, 6], [2.5, 9], [1.5, 9], [1.5, 6], [0, 6]];
const HOUSE = (ceil) => ({ version: 1,
  plot: { boundary: [[0, -7], [W, -7], [W, 20], [0, 20]], terrain: { points: [{ id: 't1', x: 3, z: -1, h: -0.65 }, { id: 't2', x: 3, z: 15, h: -0.95 }], contours: 0.5 } },
  neighbors: [],
  floors: [
    fl('kg', 'Kellergeschoss', 'basement', ring('k', D, { 0: [kw('kw1', 1), kw('kw2', 4.6)] }), [room('k1', 'Technikraum', 0, 5), room('k2', 'Hobbyraum', 5, D)]),
    fl('eg', 'Erdgeschoss', 'floor', ring('e', D, { 0: [{ id: 'hd', type: 'door', name: 'Haustür', pos: 2.4, width: 1.2, height: 2.1, sill: 0 }, win('ew2', 4.6)], 2: [win('ew3', 3, { width: 2.4, height: 2.1, sill: 0 })] }),
      [room('e1', 'Flur', 0, 4), room('e2', 'Wohnzimmer', 4, D)]),
    fl('og', 'Obergeschoss', 'floor', ring('o', D, { 0: [win('ow1', 1.6), win('ow2', 4.4)], 2: [win('ow3', 3)] }), [room('o1', 'Bad', 0, 5), room('o2', 'Schlafzimmer', 5, D)], { stairs: [stair] }),
    fl('dg', 'Dachgeschoss', 'floor', ring('d', D), [room('d1', 'Büro', 0, 5), room('d2', 'Spielzimmer', 5, D)]),
    { ...fl('dach', 'Dachstuhl', 'roof', [], ceil ? [{ id: 'spk', name: 'Speicher', points: ceil }] : []), roof: { type: 'gable', pitch: PITCH, overhang: 0.4, ridge: 'x', knee: KNEE } },
  ] });

/** NEU, nur fürs Foto: the ceiling cut where it meets the slopes (at the height of the loft floor the roof is narrower than the house) */
function clipped(poly, z0, z1) {
  const out = [];
  for (let i = 0; i < poly.length; i++) {             // Sutherland–Hodgman against z >= z0 and z <= z1
    out.push(poly[i]);
  }
  let p = poly;
  for (const [lim, keep] of [[z0, (z) => z >= z0], [z1, (z) => z <= z1]]) {
    const q = [];
    p.forEach((a, i) => {
      const b = p[(i + 1) % p.length], ia = keep(a[1]), ib = keep(b[1]);
      if (ia) q.push(a);
      if (ia !== ib) { const t = (lim - a[1]) / (b[1] - a[1]); q.push([a[0] + t * (b[0] - a[0]), lim]); }
    });
    p = q;
  }
  return p;
}

const LABEL = `(() => { window.tag = (txt, x, y, color) => { const b = document.createElement('div'); b.className = 'shotMark'; b.innerHTML = txt;
  Object.assign(b.style, { position: 'fixed', left: x + 'px', top: y + 'px', padding: '8px 12px', borderRadius: '10px', background: color || '#ff3b6b',
    color: '#fff', font: '700 17px system-ui, sans-serif', zIndex: 2147483647, border: '3px solid #fff', boxShadow: '0 4px 12px rgba(0,0,0,.5)', maxWidth: '420px' });
  document.body.append(b); }; })()`;

async function open(b, lay) {
  const pg = await b.newPage({ viewport: { width: 1400, height: 900 }, locale: 'de-DE', deviceScaleFactor: 2 });
  pg.on('pageerror', (e) => console.log('PAGEERROR', String(e)));
  await pg.addInitScript("try { localStorage.setItem('fp3d.welcome','1'); } catch (e) {}");
  await pg.goto(DEMO, { timeout: 180000 });
  await pg.waitForFunction('window.__fp && window.__fp.ready()', null, { timeout: 180000 });
  await pg.waitForTimeout(1500);
  await pg.evaluate((lay) => { const L = window.__fp.layout; for (const k of Object.keys(L)) delete L[k]; Object.assign(L, lay);
    Object.assign(window.__fp.settings(), { seeThrough: false, cutaway: true, houseFloors: 'stacked', belowLabels: false }); window.__fp.rebuild(); }, lay);
  await pg.waitForTimeout(1000);
  await pg.evaluate(LABEL);
  return pg;
}
const shot = (pg, name) => pg.screenshot({ path: `${OUT}/${name}.png` });
/** the height of the loft floor over the knee wall: the roof there is narrower than the house by run on each side */
async function inner(pg) {
  return pg.evaluate(([pitch, knee, depth]) => {
    const fp = window.__fp, F = fp.layout.floors, r = F.length - 1, dg = r - 1;
    const elev = (i) => { let y = 0; for (let k = 1; k <= i; k++) y += 3; return y; };   // (only the difference counts)
    const rise = elev(r) - elev(dg) - knee, run = rise / Math.tan(pitch * Math.PI / 180);
    return { z0: run, z1: depth - run, rise };
  }, [PITCH, KNEE, D]);
}

const HINT = `(() => { const body = document.querySelector('#propsBody'); if (!body) return false; const d = document.createElement('div');
  d.className = 'shotMark'; d.innerHTML = '<b>🧱 Decke über dem Dachgeschoss</b><br>Liegt auf dem Dachgeschoss und wird an den Dachschrägen abgeschnitten. '
    + 'Was du hier nicht zeichnest, bleibt offen bis unters Dach. Ein Loch für eine Luke: „Bodenöffnung“.';
  Object.assign(d.style, { margin: '0 0 10px', padding: '10px 12px', borderRadius: '10px', background: 'rgba(46,160,87,.18)', border: '2px solid #2ea057',
    color: 'var(--text, #fff)', font: '14px/1.45 system-ui, sans-serif' });
  body.prepend(d); return true; })()`;
/** the screen point of a point of the 3D picture (metres), from the camera of the next picture drawn (as tools/guide/clips_edit.py) */
const SCR = `window.scr = (x, y, z) => { let cam = null; const fp = window.__fp, rd = fp.renderer, o = rd.render.bind(rd);
  rd.render = (s, c) => { cam = c; return o(s, c); }; fp.frame(); rd.render = o;
  const V = fp.scene.position.constructor, v = new V(x, y, z).project(cam), b = document.querySelector('#view').getBoundingClientRect();
  return [b.left + (v.x + 1) / 2 * b.width, b.top + (1 - v.y) / 2 * b.height]; };`;
/** a tag at a point of the 3D picture */
const tag3 = (pg, txt, p, color) => pg.evaluate(([txt, p, color, scr]) => { if (!window.scr) (0, eval)(scr); const [x, y] = window.scr(...p);
  window.tag(txt, x - 60, y - 20, color); }, [txt, p, color || null, SCR]);
const hideRoof = (pg) => pg.evaluate(() => window.__fp.scene.traverse((x) => { if (x.userData?.roofPart) x.visible = false; }));

const MARK = `(() => { window.mark = (sel, n) => { const e = document.querySelector(sel); if (!e) return false;
  e.scrollIntoView({ block: 'nearest' });
  const r = e.getBoundingClientRect(), o = document.createElement('div'), b = document.createElement('div');
  o.className = b.className = 'shotMark';
  Object.assign(o.style, { position: 'fixed', left: r.left - 4 + 'px', top: r.top - 4 + 'px', width: r.width + 8 + 'px', height: r.height + 8 + 'px',
    border: '4px solid #ff3b6b', borderRadius: '10px', zIndex: 2147483646, pointerEvents: 'none', boxShadow: '0 0 0 3px rgba(0,0,0,.35)' });
  b.textContent = n;
  Object.assign(b.style, { position: 'fixed', left: r.left - 22 + 'px', top: r.top - 22 + 'px', width: '34px', height: '34px', borderRadius: '50%',
    display: 'grid', placeItems: 'center', background: '#ff3b6b', color: '#fff', font: '800 20px system-ui, sans-serif', zIndex: 2147483647,
    border: '3px solid #fff', boxShadow: '0 4px 12px rgba(0,0,0,.5)' });
  document.body.append(o, b); return true; }; window.unmark = () => document.querySelectorAll('.shotMark').forEach((e) => e.remove()); })()`;


(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const FRONT = [-6, 6.5, -9, 3, 3], TOP = [3.2, 21, 7.5, 3, 5.2];
  // 1: the floor „Dachstuhl“ in the 2D plan: the tool „Raum“, the room „Speicher“ where the ceiling is, its line in the panel
  let pg = await open(b, HOUSE(CEIL));
  await pg.evaluate(MARK);
  await pg.evaluate(() => window.__fp.switchFloor(4)); await pg.waitForTimeout(800);
  await pg.click('#view2d'); await pg.waitForTimeout(1000);
  await pg.evaluate(() => window.__fp.select('room', 'spk')); await pg.waitForTimeout(1200);
  const P = (x, z) => [398 + 51.2 * x - 60, 266 + 51.2 * z - 20];
  await pg.evaluate(([a, c]) => { window.tag('Treppenhaus', ...a, '#4b95ee'); window.tag('offen bis unters Dach', ...c, '#f59e0b'); }, [P(2.4, 7.4), P(1.6, 9.9)]);
  console.log('hint in the panel:', await pg.evaluate(() => { const e = document.querySelector('#loftCeilingHint'); if (!e) return false; e.scrollIntoView({ block: 'center' }); return true; }));
  await pg.waitForTimeout(400);
  await pg.evaluate(() => { window.mark('#tools [data-tool=room]', '1'); window.mark('#loftCeilingHint', '2'); });
  await pg.waitForTimeout(500);
  await shot(pg, '1-speicher-zeichnen');
  await pg.close();
  // 2 + 3: the whole house: from the front the roof stays closed; from above (roof hidden for the picture) the ceiling at the front
  pg = await open(b, HOUSE(CEIL));
  await pg.evaluate(() => window.__fp.setHouseMode(true)); await pg.waitForTimeout(1500);
  await pg.evaluate((c) => window.__fp.camAt(...c), FRONT); await pg.waitForTimeout(2500);
  await shot(pg, '2-dach-bleibt-zu');
  await pg.evaluate((c) => window.__fp.camAt(...c), TOP); await pg.waitForTimeout(2000);
  await hideRoof(pg); await pg.waitForTimeout(1500);
  await tag3(pg, '🧱 Betondecke', [3, 9.1, 4.0], '#2ea057');
  await tag3(pg, 'Treppenhaus', [3, 9.1, 7.6], '#4b95ee');
  await tag3(pg, 'offen bis unters Dach', [1.2, 6.3, 10.2], '#f59e0b');
  await pg.evaluate(() => window.tag('(Dach für das Bild ausgeblendet)', 420, 820, '#555'));
  await shot(pg, '3-von-oben');
  await pg.close();
  await b.close();
})();
