/* Device overview (#376): a list that the button "📋 Geräte" at the top shows and hides: every placed device linked to Home Assistant and
 * every door / window with a sensor or a roller shutter, by floor and room, with its state, its battery (the battery entity of its device
 * in Home Assistant, server: battery_of in renames.py, or the battery level it reports itself) and whether it is offline. A tap on one
 * shows it in the plan. Filters: all, on / open ("what is still on?", #471: lights and other things that run, open doors and windows),
 * with a battery (the emptiest first), offline. Low batteries turn the button orange and a tap on it opens the list at "Battery" (#471).
 * A battery that charges again by itself (a home battery storage, the parts of a solar system, a robot vacuum, an electric car, a phone,
 * #820) shows its level but is never low: nobody changes it, so it is no "change the battery" in the 🩺 Haus-Check either. Neither is the
 * battery of a thing ticked "🔕 Nicht überwachen" or on a floor left out (nowatch.js, #780; the owner for #820: "dieses Gerät nicht zählen").
 * The rows are pure (unit test: tests/devicelist.test.mjs); initDeviceList draws the panel and redraws it only when something it shows
 * changed. */
import { badgeText } from './badgetext.js';
import { ringEntities } from './ledring.js';
import { openingWalls } from './dormerwin.js';
import { openingEntities, openingPoint, isOpenState } from './openings.js';
import { windowWord } from './windowtilt.js';
import { shutterEntity, shutterEntities, shutterLabel, shutterLabelAll } from './shutters.js';
import { ballIcon, SWITCH_ICON } from './tapballs.js';
import { unwatched } from './nowatch.js';

/** a battery at or under this level (%) is low */
export const LOW_BATTERY = 20;
export const FILTERS = ['all', 'on', 'battery', 'offline'];

/** the states of things that run: what "on / open" lists (a lamp, a switch, a fan, a player that plays, a robot vacuum that cleans).
 *  Not a thermostat (it "heats" all winter), a person at home, a sensor or a lock */
const RUNS = { light: ['on'], switch: ['on'], fan: ['on'], input_boolean: ['on'], humidifier: ['on'], siren: ['on'], media_player: ['on', 'playing'], vacuum: ['cleaning'] };
/** does entity e run now (states: entity -> { state })? */
export const isRunning = (e, states) => !!e && !!RUNS[e.split('.')[0]]?.includes(states[e]?.state);

/** device types whose battery charges again by itself (#820: "for a solar home battery discharging down to ~10% is completely normal
 *  daily operation"): the power devices (a Solarbank's inverter or panel is the same device in Home Assistant as its battery), robots,
 *  the vehicles of garage.js (electric cars, e-bikes, the robot mower) */
export const CHARGES_TYPES = new Set(['battery', 'inverter', 'solarpanel', 'wallbox', 'powermeter', 'houseentry', 'fusebox', 'vacuum', 'car',
  'car_small', 'car_sedan', 'car_estate', 'car_suv', 'car_sports', 'pickup', 'van', 'camper_van', 'motorhome', 'motorhome_alcove', 'caravan',
  'motorbike', 'scooter', 'ebike', 'cargo_bike', 'ride_mower', 'robot_mower']);
/** entities whose battery charges by itself whatever the device is drawn as: a robot vacuum or mower (docks), a phone or car (device tracker) */
const CHARGES_DOMAINS = new Set(['vacuum', 'lawn_mower', 'device_tracker']);
/** does the battery of entity e on a device of this type charge again by itself (never "change the battery")? */
export const charges = (e, type) => CHARGES_TYPES.has(type) || CHARGES_DOMAINS.has(String(e || '').split('.')[0]);

const level = (n) => (Number.isFinite(n) ? { level: Math.max(0, Math.min(100, Math.round(n))), low: n <= LOW_BATTERY } : null);
const unknown = (s) => !s || s.state === 'unavailable' || s.state === 'unknown';
/** the battery of entity e: { level (0..100, null for a "battery low" sensor), low }, or null when it has none or it does not report.
 *  From the entity itself (a battery sensor, the battery level a vacuum reports: bat), else from its device's battery entity
 *  (batteryOf: entity -> battery entity). type: the type of the device it is placed as; a battery that charges by itself (charges) is
 *  { level, low: false, charges: true } */
export function batteryInfo(e, states, batteryOf = {}, type = '') {
  const b = rawBattery(e, states, batteryOf);
  return b && charges(e, type) ? { level: b.level, low: false, charges: true } : b;
}
/** battery b of a thing left out of the watching (🔕, #780): its level, never low */
const calm = (b, quiet) => (b && quiet && b.low ? { ...b, low: false } : b);

function rawBattery(e, states, batteryOf) {
  if (!e) return null;
  const own = states[e];
  if (own && e.startsWith('sensor.') && own.dc === 'battery') return unknown(own) ? null : level(parseFloat(own.state));
  if (typeof own?.bat === 'number') return level(own.bat);
  const b = batteryOf[e], s = b ? states[b] : null;
  if (unknown(s)) return null;
  if (b.startsWith('binary_sensor.')) return { level: null, low: s.state === 'on' };
  return level(parseFloat(s.state));
}

/** the room a point belongs to: the one it is in, else (a door on the edge) the nearest one within 40 cm */
function roomAt(f, x, z, env, edge) {
  const inside = f.rooms.find((r) => env.pointInPoly(x, z, r.points));
  if (inside || !edge || !env.distToPoly) return inside || null;
  return f.rooms.map((r) => ({ r, d: env.distToPoly(x, z, r.points) })).filter((q) => q.d < 0.4).sort((p, q) => p.d - q.d)[0]?.r || null;
}

/** a door / window o of wall w on floor f shows: all of the wall shows, or the part it is on (one building of several: f.wallCuts of
 *  viewOf in buildings.js, #451) */
function openingShown(f, w, o) {
  const cut = f.wallCuts?.get(w.id);
  if (!cut) return true;
  const L = Math.hypot(w.b[0] - w.a[0], w.b[1] - w.a[1]);
  return cut.some(([t0, t1]) => o.pos >= t0 * L && o.pos <= t1 * L);
}

/**
 * The overview: [{ floor, name, rooms: [{ name, items }] }], floors in their order, rooms by name (things in no room last), items by name.
 * item: { kind: 'device' | 'opening', id, floor, name, entity, type, icon (as on its tap ball), value, battery (batteryInfo), off (why it is
 * offline, offline.js), on (it runs: isRunning of any of its entities; a door / window: open); a door / window also: gate (a garage door),
 * shutter (its roller shutter's entity or ''), contact (it has a contact sensor) }. A room: { id ('' = no room), name, none, items }.
 * env: { layout (the building shown, viewOf in buildings.js), states, t, pointInPoly, distToPoly, onStates, batteryOf, offline (Map id ->
 * reason), nameOf(entity) }
 */
export function deviceRows(env) {
  const { layout, states, t } = env, off = env.offline || new Map(), batteryOf = env.batteryOf || {};
  const nameOf = env.nameOf || (() => '');
  return (layout?.floors || []).map((f, fi) => {
    const rooms = new Map(), add = (room, item) => {
      const k = room?.id ?? '';
      if (!rooms.has(k)) rooms.set(k, { id: k, name: room?.name || t('dl.noRoom'), none: !room, items: [] });
      rooms.get(k).items.push(item);
    };
    f.devices.forEach((d) => {
      const e = d.entity || ringEntities(d)[0] || (d.leds || []).find(Boolean) || '';   // an LED ring, a piece with LED zones (ledzones.js): its first light
      if (!e) return;                                              // only what is linked
      const s = states[e];
      const icon = ballIcon(d, (x) => states[x]?.dc);
      add(roomAt(f, d.x, d.z, env, false), { kind: 'device', id: d.id, floor: fi, name: d.name || nameOf(e) || t(`dev.${d.type}`), entity: e, type: d.type,
        icon: icon === SWITCH_ICON ? '⏻' : icon, value: badgeText(s, e, t, d.type), battery: calm(batteryInfo(e, states, batteryOf, d.type), unwatched(f, d)), off: off.get(d.id) || null,
        on: [d.entity, d.ledEntity, ...ringEntities(d), ...(d.leds || [])].some((x) => isRunning(x, states)) });
    });
    openingWalls(f).forEach((w) => (w.openings || []).forEach((o) => {
      const ents = openingEntities(o), sh = shutterEntity(o);
      if ((!ents.length && !sh) || !openingShown(f, w, o)) return;
      const [x, z] = openingPoint(w, o), vals = [], open = ents.some((e) => isOpenState(states[e], env.onStates));
      const tilted = open && windowWord(o, ents, (e) => isOpenState(states[e], env.onStates), (e) => states[e]) === 'tilted';   // #624
      if (ents.length) vals.push(open ? t(tilted ? 'state.tilted' : 'state.open') : ents.some((e) => states[e]) ? t('state.closed') : '—');
      const shs = shutterEntities(o);                              // several roller shutters side by side (#779): all of them in one word
      if (sh) vals.push(shs.length > 1 ? shutterLabelAll(shs.map((e) => states[e]), t, o) : shutterLabel(states[sh], t, o));
      const bat = [...ents, ...shs].filter(Boolean).map((e) => batteryInfo(e, states, batteryOf)).filter(Boolean)
        .sort((p, q) => Number(q.low) - Number(p.low) || (p.level ?? 101) - (q.level ?? 101)).map((b) => calm(b, unwatched(f, o)))[0] || null;   // the emptiest of its sensors
      add(roomAt(f, x, z, env, true), { kind: 'opening', id: o.id, floor: fi, name: o.name || t(`prop.${o.type}`), entity: ents[0] || sh, type: o.type,
        icon: o.type === 'door' ? (o.style === 'garage' ? '🚗' : '🚪') : '🪟', value: vals.join(' · '), battery: bat, off: off.get(o.id) || null, on: open,
        gate: o.type === 'door' && o.style === 'garage', shutter: sh || '', contact: ents.length > 0 });
    }));
    const list = [...rooms.values()].sort((p, q) => Number(p.none) - Number(q.none) || p.name.localeCompare(q.name));
    list.forEach((r) => r.items.sort((p, q) => p.name.localeCompare(q.name)));
    return { floor: fi, name: f.name || '', rooms: list };
  }).filter((f) => f.rooms.length);
}

/** the overview with only the things of filter ('all' | 'on' | 'battery' | 'offline'); with a battery the emptiest come first in each
 *  room, the ones that charge by themselves (#820) last. Rooms and floors that are left empty go */
export function filterRows(floors, filter = 'all') {
  const keep = filter === 'battery' ? (it) => !!it.battery : filter === 'offline' ? (it) => !!it.off : filter === 'on' ? (it) => !!it.on && !it.off : () => true;
  const order = filter === 'battery' ? (p, q) => Number(q.battery.low) - Number(p.battery.low) || Number(!!p.battery.charges) - Number(!!q.battery.charges)
    || (p.battery.level ?? 101) - (q.battery.level ?? 101) || p.name.localeCompare(q.name) : null;
  return floors.map((f) => ({ ...f, rooms: f.rooms.map((r) => {
    const items = r.items.filter(keep);
    return { ...r, items: order ? items.sort(order) : items };
  }).filter((r) => r.items.length) })).filter((f) => f.rooms.length);
}

/** counts for the head of the list and the button: { n: things, on: on / open, battery: with a battery, low: low batteries, off: offline } */
export function summary(floors) {
  const all = floors.flatMap((f) => f.rooms.flatMap((r) => r.items));
  return { n: all.length, on: all.filter((i) => i.on && !i.off).length, battery: all.filter((i) => i.battery).length, low: all.filter((i) => i.battery?.low).length, off: all.filter((i) => i.off).length };
}

/** the filter the list opens with from the button: "Battery" while batteries are low and nothing else was chosen (#471: "a tap shows which
 *  ones"), else the one chosen before */
export const openFilter = (filter, low) => (low > 0 && filter === 'all' ? 'battery' : filter);

/** the text of a battery: "🔋 85 %", low "🪫 12 %" (one that charges by itself, #820: never low); a "battery low" sensor: "🪫" / "🔋 ok" */
export function batteryText(b, t) {
  if (!b) return '';
  if (b.level == null) return b.low ? `🪫 ${t('dl.low')}` : `🔋 ${t('dl.ok')}`;
  return `${b.low ? '🪫' : '🔋'} ${b.level} %`;
}

/** ctx: $, t, layout(), states(), batteryOf(), offline() (Map id -> reason), onStates, pointInPoly, distToPoly, nameOf(entity), ready()
 *  (the states are loaded), show(target) ({ floor, kind, id }: point it out in the plan),
 *  narrow() (a phone: the list closes after a tap) */
export function initDeviceList(ctx) {
  const { $, t } = ctx;
  const pill = $('#devicesPill'), box = $('#devicePanel');
  let filter = 'all', sig = '';
  const env = () => ({ layout: ctx.layout(), states: ctx.states(), t, pointInPoly: ctx.pointInPoly, distToPoly: ctx.distToPoly, onStates: ctx.onStates,
    batteryOf: ctx.batteryOf(), offline: ctx.offline(), nameOf: ctx.nameOf });
  const isOpen = () => !box.hidden;
  function set(open) {
    box.hidden = !open; pill.classList.toggle('active', open); pill.setAttribute('aria-expanded', String(open));
    sig = '';
    if (open) render();
  }
  function el(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function render(rows = deviceRows(env())) {
    const shown = filterRows(rows, filter), sum = summary(rows);
    const key = JSON.stringify([filter, shown, t('dl.title')]);
    if (key === sig) return;
    sig = key;
    box.replaceChildren();
    const head = el('div', 'dl-head'), x = el('button', 'dl-x', '✕');
    x.type = 'button'; x.title = t('close'); x.addEventListener('click', () => set(false));
    head.append(el('b', '', t('dl.title')), x);
    const chips = el('div', 'dl-filters');
    FILTERS.forEach((k) => {
      const b = el('button', k === filter ? 'pill active' : 'pill', t(`dl.${k}`) + (k === 'battery' && sum.low ? ` (🪫 ${sum.low})` : k === 'offline' && sum.off ? ` (${sum.off})` : k === 'on' ? ` (${sum.on})` : ''));
      b.type = 'button'; b.dataset.filter = k;
      b.addEventListener('click', () => { filter = k; sig = ''; render(); });
      chips.append(b);
    });
    const info = el('p', 'sub dl-sum', [t('dl.sum', { n: sum.n }), sum.low ? t('dl.sumLow', { n: sum.low }) : '', sum.off ? t('dl.sumOff', { n: sum.off }) : ''].filter(Boolean).join(' · '));
    box.append(head, chips, info);
    if (!shown.length) { box.append(el('p', 'sub', t('dl.none'))); return; }
    const many = shown.length > 1 || ctx.layout().floors.length > 1;
    shown.forEach((f) => {
      if (many) box.append(el('h4', 'dl-floor', f.name));
      f.rooms.forEach((r) => {
        box.append(el('h5', 'dl-room', r.name));
        const ul = el('ul', 'dl-list');
        r.items.forEach((it) => {
          const li = el('li'), b = el('button', 'dl-row' + (it.off ? ' off' : ''));
          b.type = 'button'; b.dataset.id = it.id; b.title = it.entity;
          b.append(el('span', 'dl-ic', it.icon || '•'), el('span', 'dl-n', it.name));
          const right = el('span', 'dl-v');
          if (it.off) right.append(el('span', `offWhy ${it.off}`, t(`off.${it.off}`)));
          else right.append(el('span', 'dl-state', it.value));
          if (it.battery) right.append(el('span', 'dl-bat' + (it.battery.low ? ' low' : ''), batteryText(it.battery, t)));
          b.append(right);
          b.addEventListener('click', () => { if (ctx.narrow?.()) set(false); ctx.show({ floor: it.floor, kind: it.kind, id: it.id }); });
          li.append(b); ul.append(li);
        });
        box.append(ul);
      });
    });
  }
  /** after every state update: the button (with the number of low batteries), and the list while it is open */
  function update() {
    pill.hidden = !ctx.ready();
    if (pill.hidden) { if (isOpen()) set(false); return; }
    const rows = deviceRows(env());
    low = summary(rows).low;
    pill.textContent = low ? t('dl.pillLow', { n: low }) : t('dl.pill');
    pill.classList.toggle('lowbat', low > 0);
    pill.title = low ? t('dl.tipLow', { n: low }) : t('dl.tip');
    if (isOpen()) render(rows);
  }
  let low = 0;
  pill.addEventListener('click', (e) => { e.stopPropagation(); if (!isOpen()) filter = openFilter(filter, low); set(!isOpen()); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && isOpen() && !document.querySelector('dialog[open]')) set(false); });
  return { update, open: () => set(true), close: () => set(false), isOpen, low: () => low, setFilter: (k) => { filter = FILTERS.includes(k) ? k : 'all'; sig = ''; if (isOpen()) render(); },
    rows: () => deviceRows(env()) };                               // the overview as it is now (the voice search, #509)
}
