/* The pictures of the third answer to #786 (5.37.6, #824): Mario built a canopy as a further roof on the floor „Dachstuhl“, moved it down
 * and could not delete it any more. 1: where it goes away (the „×“ of its card in „Mehr Dächer“, since 5.37.6 also „🗑 Dieses Dach löschen“
 * and Entf); 2: the two canopies side by side (a further roof along the whole side vs. „＋ Vordach über die Tür“ = the device „Vordach“).
 * His terraced house as in 2/make_pictures.js (copied here, the demo with his house put in, German, numbered marks).
 *   NODE_PATH=$(npm root -g) node docs/antworten/786/3/make_pictures.js <output folder>      (PNG; made into JPG afterwards) */
const { chromium } = require('playwright');
const path = require('path');
const OUT = process.argv[2] || __dirname;
const DEMO = 'file://' + path.resolve(__dirname, '../../../../demo/floorplan3d-demo.html') + '?debug=1&skytime=13:00&mode=edit';

function ring(p, z1, ops = {}, h = 2.6) {
  const s = [[[0, 0], [6, 0]], [[6, 0], [6, z1]], [[6, z1], [0, z1]], [[0, z1], [0, 0]]];
  return s.map(([a, b], i) => ({ id: p + i, a, b, thickness: 0.3, height: h, openings: ops[i] || [] }));
}
const win = (id, pos, o = {}) => ({ id, type: 'window', style: 'double', pos, width: 1.2, height: 1.3, sill: 0.9, ...o });
const kw = (id, pos) => win(id, pos, { width: 1.0, height: 0.5, sill: 1.9 });
const room = (id, name, z0, z1) => ({ id, name, points: [[0, z0], [6, z0], [6, z1], [0, z1]] });
const fl = (id, name, kind, walls, rooms) => ({ id, name, kind, walls, rooms, devices: [], blocks: [], stairs: [], holes: [] });
const HOUSE = (o = {}) => ({ version: 1,
  plot: { boundary: [[0, -7], [6, -7], [6, 20], [0, 20]], areas: [{ id: 'weg', name: 'Weg', surface: 'paving', points: [[1.7, -7], [3.1, -7], [3.1, -2], [1.7, -2]] }],
    ...(o.plateau ? {} : { terrain: { points: [{ id: 't1', x: 3, z: -1, h: -0.65 }, { id: 't2', x: 3, z: 15, h: -0.95 }], contours: 0.5 } }) },
  neighbors: [],
  floors: [
    fl('kg', 'Kellergeschoss', 'basement', ring('k', 11, { 0: [kw('kw1', 1), kw('kw2', 4.6)], 2: [kw('kw3', 3)] }), [room('k1', 'Technikraum', 0, 5), room('k2', 'Hobbyraum', 5, 11)]),
    fl('eg', 'Erdgeschoss', 'floor', ring('e', 11, { 0: [{ id: 'hd', type: 'door', name: 'Haustür', pos: 2.4, width: 1.2, height: 2.1, sill: 0 }, win('ew1', 0.8, { width: 0.6 }), win('ew2', 4.6)],
      2: [{ id: 'ew3', type: 'window', style: 'double', pos: 3, width: 2.4, height: 2.1, sill: 0 }] }), [room('e1', 'Flur', 0, 4), room('e2', 'Wohnzimmer', 4, 11)]),
    { ...fl('og', 'Obergeschoss', 'floor', ring('o', 11, { 0: [win('ow1', 1.6), win('ow2', 4.4)], 2: [win('ow3', 1.6, { height: 2.1, sill: 0 }), win('ow4', 4.4, { height: 2.1, sill: 0 })] }), []),
      rooms: [room('o1', 'Bad', 0, 5), room('o2', 'Schlafzimmer', 5, 11), { id: 'bal', name: 'Balkon', terrace: true, rail: 'wood', ...(o.roofOver ? { roofOver: true } : {}), points: [[0, 11.15], [6, 11.15], [6, 12.5], [0, 12.5]] }] },
    fl('dg', 'Dachgeschoss', 'floor', ring('d', 11), [room('d1', 'Büro', 0, 5), room('d2', 'Spielzimmer', 5, 11)]),
    { ...fl('dach', 'Dachstuhl', 'roof', [], []), roof: { type: 'gable', pitch: 40, overhang: 0.4, ridge: 'x', ...(o.knee != null ? { knee: o.knee } : {}) } },
  ] });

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

async function open(b, lay, set = {}) {
  const pg = await b.newPage({ viewport: { width: 1400, height: 900 }, locale: 'de-DE', deviceScaleFactor: 2 });
  pg.on('pageerror', (e) => console.log('PAGEERROR', String(e)));
  await pg.goto(DEMO);
  await pg.waitForFunction('window.__fp && window.__fp.ready()', null, { timeout: 90000 });
  await pg.waitForTimeout(1500);
  await pg.evaluate(([lay, set]) => { const L = window.__fp.layout; for (const k of Object.keys(L)) delete L[k]; Object.assign(L, lay);
    Object.assign(window.__fp.settings(), { seeThrough: false, cutaway: true, houseFloors: 'stacked' }, set); window.__fp.rebuild(); }, [lay, set]);
  await pg.waitForTimeout(800);
  await pg.evaluate(MARK);
  return pg;
}
const shot = (pg, name) => pg.screenshot({ path: `${OUT}/${name}.png` });

const ROOF = 4;
/** the canopy as Mario built it: „+ Vordach (Pultdach vor dem Haus)“ on the floor „Dachstuhl“, then „Höher setzen“ down */
async function furtherCanopy(pg) {
  await pg.evaluate((ri) => { window.__fp.switchFloor(ri); document.querySelector('#floorPanel').open = true; }, ROOF); await pg.waitForTimeout(700);
  await pg.evaluate(() => document.querySelector('#addCanopy').click()); await pg.waitForTimeout(900);
  return pg.evaluate(() => { const p = window.__fp.layout.floors.at(-1).roof.parts.at(-1); p.dy = -1.4; window.__fp.rebuild(); return p.id; });
}

(async () => {
  const b = await chromium.launch();
  // 1: the canopy clicked on the floor „Dachstuhl“: its card in „Mehr Dächer“ with the × (1) and „🗑 Dieses Dach löschen“ (2)
  let pg = await open(b, HOUSE(), { cutaway: false });
  await pg.setViewportSize({ width: 1400, height: 1000 });
  const id = await furtherCanopy(pg);
  await pg.evaluate(() => { document.querySelector('#floorPanel').open = false; }); await pg.waitForTimeout(300);
  await pg.evaluate(() => window.__fp.camAt(14, 13, 26, 3, 11, 6)); await pg.waitForTimeout(1500);
  await pg.evaluate((pid) => window.__fp.select('roof', pid), id); await pg.waitForTimeout(1500);
  await pg.evaluate(() => document.querySelector('#props .roofPartCard.hi').scrollIntoView({ block: 'start' })); await pg.waitForTimeout(400);
  await pg.evaluate(() => { window.mark('#props .roofPartCard .roofPartDel', '1'); window.mark('#roofPartDelete', '2'); });
  await pg.waitForTimeout(1200);
  await shot(pg, '1-vordach-loeschen');
  await pg.close();
  // 2a: the further roof „+ Vordach (Pultdach vor dem Haus)“: along the whole long side, under the eave
  pg = await open(b, HOUSE(), { cutaway: false });
  await furtherCanopy(pg);
  await pg.evaluate(() => { const p = window.__fp.layout.floors.at(-1).roof.parts.at(-1); delete p.dy; window.__fp.rebuild(); });
  await pg.evaluate(() => window.__fp.setHouseMode(true)); await pg.waitForTimeout(1200);
  await pg.addStyleTag({ content: '.floorCard, #floorCards { display: none !important }' });
  await pg.evaluate(() => window.__fp.camAt(15, 14, 27, 3, 11, 6.5)); await pg.waitForTimeout(2800);
  await shot(pg, '2a-weiteres-dach');
  await pg.close();
  // 2b: „＋ Vordach über die Tür“ at the front door (the device „Vordach“, on two posts)
  pg = await open(b, HOUSE(), { cutaway: false });
  await pg.evaluate(() => window.__fp.switchFloor(1)); await pg.waitForTimeout(600);
  await pg.evaluate(() => window.__fp.select('opening', 'hd')); await pg.waitForTimeout(700);
  await pg.click('#porchAdd'); await pg.waitForTimeout(900);
  await pg.evaluate(() => window.__fp.select(null, null));
  await pg.evaluate(() => window.__fp.setHouseMode(true)); await pg.waitForTimeout(1200);
  await pg.addStyleTag({ content: '.floorCard, #floorCards { display: none !important }' });
  await pg.evaluate(() => window.__fp.camAt(11, 5, -13, 2.5, 0, 2.5)); await pg.waitForTimeout(2800);
  await shot(pg, '2b-vordach-tuer');
  await pg.close();
  await b.close();
})();
