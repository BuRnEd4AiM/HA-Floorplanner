/* The pictures of the sixth answer to #786 (5.41.4, Mario's answer of 2026-12-01): his terraced house (as in 5/: a basement, the 65 cm
 * plateau, a balcony at the back under the house's roof, a lived-in attic with a knee wall), each with the demo before and after:
 *   1-first: the house straight from the side: the ridge moved towards the balcony (#848), now over the middle of the house
 *   2-luecke: „Ganzes Haus“ from the side, the floors as built and the walls up (as his picture): the gap between basement and ground floor (#849)
 *   3-groesse: (after only) the roof floor, „Größe selbst festlegen“ in the roof's panel (his roof was moved by hand)
 *   4-gelaende: (after only) his house without the plateau, the ground at the front 65 cm lower: no stone wall, the walls plastered down;
 *     „Ansicht“ → „Aufeinander“ on (the floors stand on ceilings, no gaps between them)
 *   5-aufeinander: (after only) the menu „Ansicht“ with „Aufeinander“
 *   NODE_PATH=$(npm root -g) node docs/antworten/786/6/make_pictures.js <demo.html> <output folder> <name>   (PNG <name>-1-first.png …)
 *   python3 docs/antworten/786/6/to_jpg.py <folder> */
const { chromium } = require('playwright');
const path = require('path');
const [DEMO_FILE, OUT, NAME] = process.argv.slice(2);
const DEMO = 'file://' + path.resolve(DEMO_FILE) + '?debug=1&skytime=13:00&mode=edit';

function ring(p, z1, ops = {}, h = 2.6) {
  const s = [[[0, 0], [6, 0]], [[6, 0], [6, z1]], [[6, z1], [0, z1]], [[0, z1], [0, 0]]];
  return s.map(([a, b], i) => ({ id: p + i, a, b, thickness: 0.3, height: h, openings: ops[i] || [] }));
}
const win = (id, pos, o = {}) => ({ id, type: 'window', style: 'double', pos, width: 1.2, height: 1.3, sill: 0.9, ...o });
const kw = (id, pos) => win(id, pos, { width: 1.0, height: 0.5, sill: 1.9 });
const room = (id, name, z0, z1) => ({ id, name, points: [[0, z0], [6, z0], [6, z1], [0, z1]] });
const fl = (id, name, kind, walls, rooms) => ({ id, name, kind, walls, rooms, devices: [], blocks: [], stairs: [], holes: [] });
const HOUSE = (o = {}) => ({ version: 1,
  plot: { boundary: [[0, -7], [6, -7], [6, 20], [0, 20]], areas: [{ id: 'weg', name: 'Weg', surface: 'paving', points: [[1.7, -7], [3.1, -7], [3.1, -2], [1.7, -2]] },
    { id: 'pl', name: 'Plateau', rise: 0.65, edge: 'wall', wall: 'stone', surface: 'slabs', points: [[-0.36, -0.36], [6.36, -0.36], [6.36, 11.36], [-0.36, 11.36]] },
    { id: 'ter', name: 'Terrasse', surface: 'paving', points: [[0, 11.36], [6, 11.36], [6, 14.5], [0, 14.5]] }],
    terrain: { points: [{ id: 't1', x: 3, z: -1, h: 0 }, { id: 't2', x: 3, z: 15, h: -0.3 }], contours: 0.5 } },
  neighbors: [],
  floors: [
    fl('kg', 'Kellergeschoss', 'basement', ring('k', 11, { 0: [kw('kw1', 1), kw('kw2', 4.6)], 2: [kw('kw3', 1.5), kw('kw4', 4.5)] }), [room('k1', 'Technikraum', 0, 5), room('k2', 'Hobbyraum', 5, 11)]),
    fl('eg', 'Erdgeschoss', 'floor', ring('e', 11, { 0: [{ id: 'hd', type: 'door', name: 'Haustür', pos: 2.4, width: 1.2, height: 2.1, sill: 0 }, win('ew1', 0.8, { width: 0.6 }), win('ew2', 4.6)],
      2: [{ id: 'ew3', type: 'window', style: 'double', pos: 3, width: 2.4, height: 2.1, sill: 0 }] }), [room('e1', 'Flur', 0, 4), room('e2', 'Wohnzimmer', 4, 11)]),
    { ...fl('og', 'Obergeschoss', 'floor', ring('o', 11, { 0: [win('ow1', 1.6), win('ow2', 4.4)], 2: [win('ow3', 1.6, { height: 2.1, sill: 0 }), win('ow4', 4.4, { height: 2.1, sill: 0 })] }), []),
      rooms: [room('o1', 'Bad', 0, 5), room('o2', 'Schlafzimmer', 5, 11), { id: 'bal', name: 'Balkon', terrace: true, rail: 'wood', ...(o.roofOver ? { roofOver: true } : {}), points: [[0, 11.15], [6, 11.15], [6, 12.5], [0, 12.5]] }] },
    fl('dg', 'Dachgeschoss', 'floor', ring('d', 11), [room('d1', 'Büro', 0, 5), room('d2', 'Spielzimmer', 5, 11)]),
    { ...fl('dach', 'Dachstuhl', 'roof', [], []), roof: { type: 'gable', pitch: 40, overhang: 0.4, ridge: 'x', ...(o.knee != null ? { knee: o.knee } : {}) } },
  ] });
const withHim = (o = {}) => {
  const h = HOUSE({ roofOver: true, knee: 1 });
  if (o.noPlateau) {                                             // the ground lowered instead: 65 cm at the front, the terrace at the back
    h.plot.areas = h.plot.areas.filter((a) => a.id !== 'pl');
    h.plot.terrain.points = [{ id: 't1', x: 3, z: -1.5, h: -0.65 }, { id: 't2', x: 3, z: 12.5, h: -0.1 }];
    h.plot.areas.find((a) => a.id === 'ter').points = [[0, 11], [6, 11], [6, 14.5], [0, 14.5]];
  }
  return h;
};

async function open(b, lay, extra = {}) {
  const pg = await b.newPage({ viewport: { width: 1400, height: 900 }, locale: 'de-DE', deviceScaleFactor: 2 });
  pg.on('pageerror', (e) => console.log('PAGEERROR', String(e)));
  await pg.goto(DEMO);
  await pg.waitForFunction('window.__fp && window.__fp.ready()', null, { timeout: 90000 });
  await pg.waitForTimeout(1500);
  await pg.evaluate(([lay, extra]) => { const L = window.__fp.layout; for (const k of Object.keys(L)) delete L[k]; Object.assign(L, lay);
    Object.assign(window.__fp.settings(), { seeThrough: false, cutaway: false, lowWalls: false, houseFloors: 'normal' }, extra); window.__fp.rebuild(); }, [lay, extra]);
  await pg.waitForTimeout(800);
  return pg;
}
/** the middle of the 3D view (looking straight at the gable, the middle of the house) for the line in to_jpg.py */
const middle = (pg) => pg.evaluate(() => { const c = [...document.querySelectorAll('canvas')].sort((p, q) => q.clientWidth * q.clientHeight - p.clientWidth * p.clientHeight)[0].getBoundingClientRect(); return c.left + c.width / 2; });
const CLIP = { x: 160, y: 140, width: 900, height: 740 };
const shot = (pg, name, clip = CLIP) => pg.screenshot({ path: `${OUT}/${NAME}-${name}.png`, clip });

(async () => {
  const b = await chromium.launch();
  let pg = await open(b, withHim());
  await pg.evaluate(() => window.__fp.switchFloor(1)); await pg.waitForTimeout(1000);
  await pg.evaluate(() => window.__fp.setHouseMode(true)); await pg.waitForTimeout(1500);
  await pg.evaluate(() => window.__fp.camAt(34, 7.5, 5.5, 3, 5.5, 5.5)); await pg.waitForTimeout(3000);   // straight at the gable, at the house's middle (z 5.5)
  await shot(pg, '1-first');
  require('fs').writeFileSync(`${OUT}/${NAME}-1-first.json`, JSON.stringify({ mid: (await middle(pg)) - CLIP.x }));
  await pg.evaluate(() => window.__fp.camAt(-17, 3.5, -7, 3, 2.2, 5.5)); await pg.waitForTimeout(3000);   // like his picture: from the side, a little from the front
  await shot(pg, '2-luecke');
  if (NAME === 'nachher') {
    await pg.evaluate(() => window.__fp.setHouseMode(false)); await pg.waitForTimeout(800);
    await pg.evaluate(() => window.__fp.switchFloor(4)); await pg.waitForTimeout(1200);
    await pg.evaluate(() => window.__fp.select('roof', 'dach:roof')); await pg.waitForSelector('#roofManual', { state: 'attached', timeout: 10000 });
    await pg.evaluate(() => { const m = document.querySelector('#roofManual'); for (let d = m.closest('details'); d; d = d.parentElement?.closest('details')) d.open = true;
      m.scrollIntoView({ block: 'center' }); }); await pg.waitForTimeout(800);
    const r = await pg.evaluate(() => { const q = document.querySelector('#roofManual').closest('label').getBoundingClientRect(); return { x: q.left, y: q.top, w: q.width, h: q.height }; });
    await pg.screenshot({ path: `${OUT}/${NAME}-3-groesse.png` });
    require('fs').writeFileSync(`${OUT}/${NAME}-3-groesse.json`, JSON.stringify(r));
    await pg.close();
    pg = await open(b, withHim({ noPlateau: true }));
    await pg.evaluate(() => window.__fp.switchFloor(1)); await pg.waitForTimeout(1000);
    await pg.evaluate(() => window.__fp.setHouseMode(true)); await pg.waitForTimeout(1500);
    await pg.click('#viewMenuBtn'); await pg.waitForTimeout(600);                                   // „Ansicht“: „Aufeinander“ on, „Durchsichtig“ off
    const on = (sel) => pg.evaluate((sel) => document.querySelector(sel).classList.contains('active'), sel);
    if (!(await on('#stackToggle'))) { await pg.click('#stackToggle'); await pg.waitForTimeout(1200); }
    if (!(await pg.isVisible('#seeToggle'))) { await pg.click('#viewMenuBtn'); await pg.waitForTimeout(600); }
    if (await on('#seeToggle')) { await pg.click('#seeToggle'); await pg.waitForTimeout(1200); }
    if (await pg.isVisible('#viewMenu')) { await pg.click('#viewMenuBtn'); await pg.waitForTimeout(600); }
    await pg.evaluate(() => window.__fp.camAt(-15, 4, -9, 3, 4.5, 2.6)); await pg.waitForTimeout(3000);
    await shot(pg, '4-gelaende');
    await pg.click('#viewMenuBtn'); await pg.waitForTimeout(800);                                   // the menu „Ansicht“: „Aufeinander“ is on
    const box = (sel) => pg.evaluate((sel) => { const q = document.querySelector(sel).getBoundingClientRect(); return { x: q.left, y: q.top, w: q.width, h: q.height }; }, sel);
    const m = await box('#viewMenu'), k = await box('#stackToggle'), btn = await box('#viewMenuBtn');
    const clip = { x: Math.floor(m.x - 20), y: Math.floor(m.y - 20), width: Math.ceil(Math.max(m.x + m.w, btn.x + btn.w) - m.x + 40), height: Math.ceil(btn.y + btn.h - m.y + 40) };
    await pg.screenshot({ path: `${OUT}/${NAME}-5-aufeinander.png`, clip });
    require('fs').writeFileSync(`${OUT}/${NAME}-5-aufeinander.json`, JSON.stringify({ k: { x: k.x - clip.x, y: k.y - clip.y, w: k.w, h: k.h }, btn: { x: btn.x - clip.x, y: btn.y - clip.y, w: btn.w, h: btn.h } }));
  }
  await b.close();
})();
