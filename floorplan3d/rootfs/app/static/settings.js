/* Settings: the form of the settings dialog (which field holds which setting, lengths shown in m or ft), loading them from the add-on (with
 * retries while it restarts), saving every change (the ETag guards against overwriting a change made on another screen), and its group
 * "Users & tablets" (tablet assignments, mirrored to a file; it was a dialog of its own until #454). Applying the settings to the 3D view
 * stays in app.js. Form reading and the rules between settings are pure functions (tested). */
import { startPreset, forSaving, keepSession } from './viewprefs.js';

/** setting -> form field */
export const BINDINGS = {
  language: '#setLanguage', theme: '#setTheme', symbols: '#setSymbols', units: '#setUnits', grid: '#setGrid',
  wallHeight: '#setWallHeight', wallThickness: '#setWallThickness', autosaveSeconds: '#setAutosave',
  shadows: '#setShadows', labelMode: '#setLabels', cameraImages: '#setCameraImages', earth: '#setEarth', earthMargin: '#setEarthMargin', lowWalls: '#setLowWalls', sky: '#setSky', energyCard: '#setEnergyCard', roomTiles: '#setRoomTiles', roomLabels: '#setRoomLabels', windowFrames: '#setWindowFrames',
  alerts: '#setAlerts', alertJump: '#setAlertJump', tabBar: '#setTabBar', weatherEntity: '#setWeather', idleReturn: '#setIdleReturn', saver: '#setSaver', saverAfter: '#setSaverAfter', saverSpeed: '#setSaverSpeed', saverClock: '#setSaverClock', nightDim: '#setNightDim', nightFrom: '#setNightFrom', nightTo: '#setNightTo', dimAfter: '#setDimAfter', dimLevel: '#setDimLevel', dimClock: '#setDimClock', wakeEntity: '#setWakeEntity', keepAwake: '#setKeepAwake', reloadAt: '#setReloadAt', cleanBtn: '#setCleanBtn', cleanSecs: '#setCleanSecs', cutaway: '#setCutaway', seeThrough: '#setSeeThrough', belowLabels: '#setBelowLabels', wallStop: '#setWallStop', placeSelect: '#setPlaceSelect', updateCheck: '#setUpdateCheck', autoBackup: '#setAutoBackup', backupEveryHours: '#setBackupEvery', backupKeepDays: '#setBackupKeepDays', backupKeepCount: '#setBackupKeepCount', backupRecording: '#setBackupRecording', backupSecrets: '#setBackupSecrets', timelineOn: '#setTimelineOn', timelineKeepDays: '#setTimelineKeep',
  wallOpacity: '#setWallOpacity', belowVisibility: '#setBelow', belowMode: '#setBelowMode', houseFloors: '#setHouseFloors', glowRadius: '#setGlowRadius', glowStrength: '#setGlowStrength', glowHeight: '#setGlowHeight',
  defaultLightColor: '#setDefaultLight', bgTop: '#setBgTop', bgBottom: '#setBgBottom', bgGlow: '#setBgGlow', bgGlowStrength: '#setBgGlowStrength',
};
/** settings that are lengths: shown in the current unit, stored in metres */
export const DISP_KEYS = new Set(['wallHeight', 'wallThickness', 'glowRadius', 'glowHeight', 'earthMargin']);

/** the value of one form field for a setting. el: { type, value, checked }; returns undefined when the field keeps the old value */
export function formValue(key, el, fromDisp) {
  if (el.type === 'checkbox') return el.checked;
  if (key === 'idleReturn') return Math.max(0, parseFloat(el.value) || 0);   // 0 = off
  if (key === 'wakeEntity') return el.value.trim();
  if (el.type === 'number') {
    const v = parseFloat(el.value);
    return Number.isFinite(v) && v > 0 ? (DISP_KEYS.has(key) ? fromDisp(v) : v) : undefined;
  }
  if (el.type === 'range') return parseFloat(el.value) || 0;
  if (key === 'grid') return parseFloat(el.value);
  return el.value;
}
/** what a form field shows for a setting */
export function fieldValue(key, value, toDisp) {
  return DISP_KEYS.has(key) ? toDisp(value) : String(value);
}
/** "Auto" (walls sink) and "See-through" exclude each other: the one switched on last wins. Returns the settings to keep (a copy when changed). */
export function resolveWallView(prev, next) {
  if (!(next.seeThrough && next.cutaway)) return next;
  return !prev.seeThrough ? { ...next, cutaway: false } : { ...next, seeThrough: false };
}
/** the entities that can wake a wall tablet (⚙ → Wandtablet, kiosk.js): motion and presence sensors first, then the other binary sensors,
 *  helpers, switches and people */
export function wakeEntities(entities) {
  const rank = (e) => {
    const [dom] = e.entity_id.split('.');
    if (dom === 'binary_sensor') return /motion|occupancy|presence|moving|bewegung|praesenz|präsenz|anwesen/i.test(`${e.entity_id} ${e.device_class || ''} ${e.name || ''}`) ? 0 : 1;
    return { input_boolean: 2, person: 3, switch: 4, device_tracker: 5, media_player: 6 }[dom] ?? 9;
  };
  return (entities || []).filter((e) => typeof e?.entity_id === 'string' && rank(e) < 9)
    .sort((a, b) => rank(a) - rank(b) || a.entity_id.localeCompare(b.entity_id));
}
/** how many users have a tablet assignment (room or view) */
export const tabletUsers = (s) => new Set([...Object.keys(s.userRooms || {}), ...Object.keys(s.userViews || {}), ...Object.keys(s.userPresets || {}), ...Object.keys(s.userLocks || {}), ...Object.keys(s.userBuildings || {}), ...Object.keys(s.userTabs || {}), ...Object.keys(s.userRights || {}), ...Object.keys(s.userKiosk || {}),
  ...Object.keys(s.startViews || {}).filter((u) => u !== '*')]).size;

/** fn wrapped so that only one call runs at a time; calls that come in meanwhile are folded into ONE more run right after it. fn gets
 *  newer(): true when another call came in after it started (what it has is out of date then). Two quick changes in the settings were
 *  both sent with the same ETag and the second was refused as "changed on another screen" (#333). */
export function oneAtATime(fn) {
  let running = null, again = false;
  const loop = async () => {
    try { do { again = false; await fn(() => again); } while (again); } finally { running = null; }
  };
  return () => {
    if (running) { again = true; return running; }
    running = loop();
    return running;
  };
}
/** ctx: $, t, get() (the settings), set(next), ui (settingsui.js), toDisp(m), fromDisp(v), layout(), entities(), perfStored, perfKey, setStatus(txt),
 *  ready(next) (optional, awaited before committed: e.g. fetch a newly chosen language), committed(prev) (apply the new settings to the house and the view), alert(txt), reload(), facadeUi (finishui.js: the facade, #448), doorsUi (looksui.js: the doors, #754),
 *  parts (more pieces of the form with fill(settings) / read(next): the favourites and the light groups, #471) */
export function initSettings(ctx) {
  const { $, t, ui } = ctx;
  const dlg = $('#settingsDialog'), usersGroup = dlg.querySelector('details[data-group=users]');
  let loaded = false, etag = null;   // never save settings that were not loaded from the server first (would wipe e.g. the tablet assignments)
  let preset = null;                 // this user's own start values for the look (#250, viewprefs.js): never saved as everybody's settings
  /** settings from the server laid over the current ones; the preset fields stay as this browser has them */
  const fromServer = (srv) => ctx.set({ ...ctx.get(), ...srv, ...keepSession(ctx.get(), preset) });
  /** start this user's preset (from api/me) on top of the loaded settings; false when it sets nothing. fields: what it may set (the
   *  dashboard card adds its own look, viewprefs.js CARD_FIELDS) */
  function usePreset(p, fields) {
    preset = startPreset(ctx.get(), p, fields);
    if (preset) { ctx.set(preset.settings); fill(); }                // the form shows what this user sees
    return !!preset;
  }

  function fill() {
    const settings = ctx.get();
    for (const [key, sel] of Object.entries(BINDINGS)) {
      const el = $(sel);
      if (el.type === 'checkbox') el.checked = !!settings[key];
      else el.value = fieldValue(key, settings[key], ctx.toDisp);
    }
    $('#earthMarginNote').hidden = !(ctx.layout().plot?.boundary?.length >= 3);
    $('#weatherList').replaceChildren(...ctx.entities().filter((e) => e.entity_id.startsWith('weather.')).map((e) => { const o = document.createElement('option'); o.value = e.entity_id; o.label = e.name; return o; }));
    $('#wakeList').replaceChildren(...wakeEntities(ctx.entities()).map((e) => { const o = document.createElement('option'); o.value = e.entity_id; o.label = e.name; return o; }));   // ⚙ → Wandtablet (kiosk.js)
    $('#setPerf').value = ctx.perfStored;
    ctx.facadeUi?.fill(settings);                                  // the facade (#448, finishui.js)
    ctx.doorsUi?.fill(settings);                                   // the house's doors (#754, looksui.js)
    (ctx.parts || []).forEach((p) => p.fill(settings));
    ui.renderTablets();
    ui.renderStops('#tempStops', 'tempStops', '°C');
    ui.renderStops('#humidStops', 'humidStops', '%');
    ui.renderStops('#co2Stops', 'co2Stops', 'ppm');
  }
  function read() {
    const settings = ctx.get(), next = { ...settings };
    for (const [key, sel] of Object.entries(BINDINGS)) {
      const v = formValue(key, $(sel), ctx.fromDisp);
      if (v !== undefined) next[key] = v;
    }
    const tb = ui.readTablets(); next.userRooms = tb.rooms; next.userViews = tb.views; next.userPresets = tb.presets; next.userLocks = tb.locks; next.userBuildings = tb.buildings; next.userTabs = tb.tabs;
    next.userRights = tb.rights; next.userKiosk = tb.kiosk;          // per kind of device, a tablet's own wall tablet values (5.13.0)
    const all = settings.startViews?.['*'];                          // the start view of everybody is set in the settings dialog (startview.js, #315)
    next.startViews = { ...(all ? { '*': all } : {}), ...tb.starts };
    next.tempStops = ui.readStops('#tempStops', settings.tempStops);
    next.humidStops = ui.readStops('#humidStops', settings.humidStops);
    next.co2Stops = ui.readStops('#co2Stops', settings.co2Stops);
    ctx.facadeUi?.read(next);
    ctx.doorsUi?.read(next);
    (ctx.parts || []).forEach((p) => p.read(next));
    return next;
  }
  async function load() {
    for (let i = 0; i < 6 && !loaded; i++) {
      try {
        const r = await fetch('api/settings');
        if (r.ok) { fromServer(await r.json()); etag = r.headers.get('ETag'); loaded = true; fill(); break; }   // the form always shows the real settings: every later save reads it back
      } catch { /* add-on is probably restarting, try again */ }
      await new Promise((res) => setTimeout(res, 1000 * (i + 1)));
    }
    return loaded;
  }
  /** save the current settings as they are (without reading the form). One save at a time: a change made while one is on its way is
   *  saved right after it, with its new ETag; the answer of the older save does not overwrite that newer change. */
  const save = oneAtATime(async (newer) => {
    try {
      const out = forSaving(ctx.get(), preset);                         // the preset fields go as everybody's values, unless changed on purpose
      const r = await fetch('api/settings', { method: 'PUT', headers: { 'Content-Type': 'application/json', ...(etag ? { 'If-Match': etag } : {}) }, body: JSON.stringify(out.body) });
      if (r.ok) { preset = out.state; const srv = await r.json(); etag = r.headers.get('ETag'); if (!newer()) fromServer(srv); }
      else if (r.status === 409) { ctx.alert(t('set.changedElsewhere')); ctx.reload(); }
    } catch { /* offline: settings stay for this session */ }
  });
  /** the form changed: read it, apply it, save it */
  async function commit() {
    if (!loaded && !(await load())) { ctx.setStatus(t('set.notLoaded')); return; }
    const prev = ctx.get(), read1 = read(), next = resolveWallView(prev, read1);
    ctx.set(next);
    if (next !== read1) fill();
    await ctx.ready?.(next);                                          // e.g. the texts of a newly chosen language (i18n.js)
    ctx.committed(prev);
    fill();
    await save();
  }
  $('#setPerf').addEventListener('change', (e) => {     // per device (this browser), not for the whole house: needs a fresh start
    try { if (e.target.value === 'auto') localStorage.removeItem(ctx.perfKey); else localStorage.setItem(ctx.perfKey, e.target.value); } catch { /* no storage */ }
    ctx.reload();
  });
  $('#settingsBtn').addEventListener('click', () => { fill(); dlg.showModal(); if (usersGroup?.open) openUsers(); });

  /* ---- group "Users & tablets" (admins only): tablets per user, mirrored to users.json ---- */
  async function refreshUsersFile(note = '') {
    const el = $('#usersFileStatus');
    try {
      const r = await fetch('api/users-file');
      if (!r.ok) { el.textContent = note; return; }
      const s = await r.json();
      el.classList.toggle('warn', !s.inSync);
      el.textContent = note || (!s.exists ? t('users.fileNone') : s.inSync ? t('users.fileOk', { n: s.users }) : t('users.fileDiff', { f: s.fileUsers, n: s.users }));
    } catch { el.textContent = note; }
  }
  async function syncUsersFile() {
    try {
      const r = await fetch('api/users-file/sync', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' });
      const body = await r.json().catch(() => ({}));
      if (r.status === 404) { await refreshUsersFile(t('users.syncMissing')); return; }
      if (!r.ok) { await refreshUsersFile(t('users.syncFail', { msg: body.error || r.status })); return; }
      fromServer(body); etag = r.headers.get('ETag') || etag;
      ui.renderTablets();
      await refreshUsersFile(t('users.syncDone', { n: tabletUsers(ctx.get()) }));
    } catch (e) { await refreshUsersFile(t('users.syncFail', { msg: String(e.message || e) })); }
  }
  async function saveUsersFile() {
    try {
      await commit();                                                   // what is typed in the dialog goes along
      const r = await fetch('api/users-file/sync', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ direction: 'save' }) });
      const body = await r.json().catch(() => ({}));
      if (!r.ok) { await refreshUsersFile(t('users.syncFail', { msg: body.error || r.status })); return; }
      etag = r.headers.get('ETag') || etag;
      await refreshUsersFile(t('users.saveDone', { n: tabletUsers(ctx.get()) }));
    } catch (e) { await refreshUsersFile(t('users.syncFail', { msg: String(e.message || e) })); }
  }
  /** the group was opened (or the settings with it open): the users of Home Assistant, whether the file matches, the rooms of all houses */
  async function openUsers() {
    if (!loaded) await load();               // the form must hold the real settings before the first save reads it back (else the defaults, e.g. the hologram theme, win)
    ui.loadHaUsers(); refreshUsersFile();
    ui.loadRoomGroups().then((ok) => { if (dlg.open && ok) ui.renderTablets(); });   // all houses, grouped; the first paint already shows the open house
  }
  usersGroup?.addEventListener('toggle', () => { if (usersGroup.open && dlg.open) openUsers(); });
  $('#usersSave').addEventListener('click', saveUsersFile);
  $('#usersSync').addEventListener('click', syncUsersFile);
  dlg.addEventListener('change', async (e) => { await commit(); if (usersGroup?.contains(e.target)) refreshUsersFile(); });
  dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });     // a click on the dark backdrop closes it too
  /** read the stored settings again (the add-on changed them itself, e.g. a renamed weather entity): no stale copy, no false conflict */
  async function refetch() { loaded = false; return load(); }
  return { fill, read, load, refetch, save, commit, usePreset, loaded: () => loaded };
}
