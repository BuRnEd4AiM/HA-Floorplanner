/* The pictures of the fifth answer to #786 (5.41.3, Mario's pictures of 2026-11-23 and 2026-11-30): his terraced house on its 65 cm
 * plateau (as „▲ Plateau unter das Haus“ lays it, 21 cm past the walls), the ground falling to the back, a terrace behind; the light wells
 * at the front and at the back (#844) and the roof from the side (its edge), each with the demo before and after.
 *   NODE_PATH=$(npm root -g) node docs/antworten/786/5/make_pictures.js <demo.html> <output folder> <name>   (PNG <name>-1-vorne.png …)
 *   python3 docs/antworten/786/5/to_jpg.py <folder>                                                       (vorher + nachher side by side) */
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


async function open(b, lay) {
  const pg = await b.newPage({ viewport: { width: 1400, height: 900 }, locale: 'de-DE', deviceScaleFactor: 2 });
  pg.on('pageerror', (e) => console.log('PAGEERROR', String(e)));
  await pg.goto(DEMO);
  await pg.waitForFunction('window.__fp && window.__fp.ready()', null, { timeout: 90000 });
  await pg.waitForTimeout(1500);
  await pg.evaluate((lay) => { const L = window.__fp.layout; for (const k of Object.keys(L)) delete L[k]; Object.assign(L, lay);
    Object.assign(window.__fp.settings(), { seeThrough: false, cutaway: true, houseFloors: 'stacked' }); window.__fp.rebuild(); }, lay);
  await pg.waitForTimeout(800);
  return pg;
}
const shot = (pg, name) => pg.screenshot({ path: `${OUT}/${NAME}-${name}.png`, clip: { x: 160, y: 232, width: 740, height: 600 } });

(async () => {
  const b = await chromium.launch();
  const pg = await open(b, HOUSE());
  await pg.evaluate(() => window.__fp.switchFloor(1)); await pg.waitForTimeout(1500);      // the ground floor, the basement under it
  await pg.evaluate(() => window.__fp.camAt(6.6, 2.0, -3.3, 3.6, -0.2, 0.3)); await pg.waitForTimeout(2500);
  await shot(pg, '1-vorne');
  await pg.evaluate(() => window.__fp.camAt(5.2, 2.4, 15.8, 3, 11.2, 0.2)); await pg.waitForTimeout(2500);
  await shot(pg, '2-hinten');
  await pg.evaluate(() => window.__fp.setHouseMode(true)); await pg.waitForTimeout(1500);
  await pg.evaluate(() => window.__fp.camAt(15, 13, 21, 3, 6, 9.5)); await pg.waitForTimeout(3000);
  await shot(pg, '3-dach');
  await b.close();
})();
