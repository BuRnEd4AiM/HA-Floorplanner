/* Beispielbilder für docs/ideen-5.39 (2026-11-30): die Video-Anleitung merkt, ob man „Klassisch“ oder „✨ Neu“ benutzt.
 *   die Seite der Anleitung mit den Vorschaubildern bauen (README.md), dazu die Standbilder: python3 docs/ideen-5.39/v2_stills.py <site>/de
 *   (cd <site> && python3 -m http.server 8765 --bind 127.0.0.1) &
 *   cd demo && npm ci && node build.mjs && cd ..
 *   node docs/ideen-5.39/make_pictures.cjs <ordner>
 *   python3 docs/ideen-5.39/to_jpg.py <ordner> docs/ideen-5.39 */
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const OUT = process.argv[2];
const SITE = 'http://127.0.0.1:8765/';
const demo = 'file://' + path.resolve('demo/floorplan3d-demo.html');
const mock = fs.readFileSync(path.join(__dirname, 'mockup.js'), 'utf8');
const V2 = ['window-setup', 'window-tilt', 'window-fixed', 'door-shutter'];                       // schon mit „✨ Neu“ gefilmt
const PANEL = [...V2, 'window-stacked', 'skylight', 'light-well', 'house-looks'];                 // zeigen die Leiste rechts

async function page(b, file, o, play, h = 1320) {
  const c = await b.newContext({ locale: 'de-DE', viewport: { width: 1400, height: h }, deviceScaleFactor: 2 });
  const pg = await c.newPage();
  await pg.goto(`${SITE}?lang=de&q=Fenster`);
  await pg.waitForSelector('.card');
  await pg.evaluate(() => { document.querySelectorAll('.card video').forEach((v) => v.remove()); });
  if (o) { await pg.addScriptTag({ content: mock }); await pg.evaluate((x) => window.__mk(x), o); }
  if (play) await pg.evaluate((id) => window.__mkPlayer(id), play);
  await pg.waitForTimeout(800);
  await pg.screenshot({ path: path.join(OUT, file) });
  await c.close();
}

async function app(b, file) {
  const c = await b.newContext({ locale: 'de-DE', viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
  const pg = await c.newPage();
  await pg.addInitScript("try { localStorage.setItem('fp3d.welcome','1'); localStorage.setItem('fp.ui','v2'); } catch (e) {}");
  await pg.goto(demo + '?debug=1&mode=edit', { timeout: 180000 });
  await pg.waitForFunction('window.__fp && window.__fp.ready()', null, { timeout: 180000 });
  await pg.waitForTimeout(2500);
  await pg.evaluate(() => document.querySelector('#guideBtn').click());   // (sonst im Menü „⋯“)
  await pg.waitForSelector('.guideDlg[open] .gvFrame');
  await pg.waitForTimeout(1500);
  await pg.evaluate((src) => {
    const d = document.querySelector('.guideDlg');
    d.querySelector('.gvFrame').src = src;
    d.querySelector('.gvStatus').textContent = 'In der Demo kommen die Videos immer aus dem Internet.';
    d.querySelector('.gvStatus').classList.remove('warn');
  }, `${SITE}?embed=1&lang=de&ui=v2&q=Fenster`);
  await pg.waitForTimeout(1500);
  const fr = pg.frames().find((f) => f.url().startsWith(SITE));
  await fr.waitForSelector('.card');
  await fr.addScriptTag({ content: mock });
  await fr.evaluate((x) => window.__mk(x), { ui: 'v2', app: true, v2: V2, panel: PANEL });
  await pg.waitForTimeout(1000);
  await pg.screenshot({ path: path.join(OUT, file) });
  await c.close();
}

(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  await page(b, '01-heute.png', null);
  await page(b, '02-neu-frage.png', { ui: 'classic', app: false, v2: V2, panel: PANEL });
  await page(b, '03-neu-klassisch.png', { ui: 'classic', app: true, v2: V2, panel: PANEL });
  await page(b, '04-neu-neu.png', { ui: 'v2', app: true, v2: V2, panel: PANEL });
  await page(b, '05-neu-video.png', { ui: 'v2', app: true, v2: V2, panel: PANEL }, 'window-setup', 1000);
  await page(b, '06-neu-video-fehlt.png', { ui: 'v2', app: true, v2: V2, panel: PANEL }, 'window-stacked', 1000);
  await app(b, '07-neu-in-der-app.png');
  await b.close();
})();
