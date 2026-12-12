/* The page ⚡ Energie of the tab bar (#481): today, a week, a month or a year of a house (or all houses together; since 4.70.0 also of a
 * building of a plan that counts power per building, energyunits.js: each building is then one more "house" here) from Home Assistant's
 * long-term statistics: used, from the sun, from the grid, fed in, made itself, what it cost, a bar per hour / day / month (made itself
 * and from the grid), the devices that used most, gas and water, the charge of the batteries (#515, batterycard.js). The rules are in
 * energyhistory.js and batterylevels.js (tested); this file asks the add-on (api/energy/meters, api/energy/stats, api/energy/levels,
 * api/layout of the other houses) and draws. */
import { KINDS, periodRange, isoLocal, houseMeters, mergeMeters, meterIds, hasMeters, bars, totals, cost, priceOf, topDevices, elapsed,
  fmtAmount, barMax, cleanMeters, compareMeters, compareHouses } from './energyhistory.js';
import { initEnergyCompare } from './energycompare.js';
import { cardBatteries, houseBatteries, levelPeriod } from './batterylevels.js';
import { initBatteryCard } from './batterycard.js';
import { withBarTips } from './bartip.js';
import { initStandbyCard } from './standbycard.js';
import { TILE_ICONS, ringDash, areaPaths } from './energyglass.js';
import { setIconText } from './icons.js';

const OWN = '#cc7a00', GRID = '#488fc2';           // made itself (sun, battery) / from the grid: the colours of "Strom jetzt", checked for colour blindness
const ALL = '*', CMP = 'cmp';                     // all houses added up / side by side (⚖ Vergleichen, #495)

/** ctx: t, el (the page), lang(), layout() (the house shown), houseId(), houses() ([{ id, name }]), units(layout, house, withHouse) (what counts
 *  power in a plan: energyUnits), shownBuilding() (the building chosen at the top: the page shows it; all of them: side by side), changed() (the tab bar again: the page
 *  can have something now or not), board (pageboard.js, #484: keys tiles, chart, battery, top, more; in ⚖ Vergleichen cmp:tiles,
 *  cmp:chart, cmp:now, cmp:cost, battery; standby: 🔌 Stromfresser), canEdit(), editFlow(flow) (a ready routine in the editor of ▶ Abläufe), states() (the power and the charge of each house now), nameOf(entity) (its name in Home Assistant) */
export function initEnergyPage(ctx) {
  const { t, el } = ctx;
  let ha = null, haErr = false, asking = null, askedAt = 0;   // Home Assistant's energy dashboard: { meters, devices, price, levels, plugs }
  let kind = 'day', offset = 0, house = null, drawn = '', run = 0, forced = false;   // forced: a forced drawing overtaken by a newer one stays forced
  let lastShown;                                   // the building shown at the top when the page last looked: another one, the page follows it
  const layouts = new Map();                       // other houses: id -> layout (for their meters)
  let gradSeq = 0;                                 // ids of the colour runs of the soft area (glass designs), one per chart
  let cmp = null, cmpGrid = null;                  // ⚖ Vergleichen: { p, stats } of the last statistics asked for, and its grid
  const make = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const btn = (cls, text, on) => { const b = make('button', cls, text); b.type = 'button'; b.addEventListener('click', on); return b; };
  const lang = () => ctx.lang() || 'de';
  const num = (v) => fmtAmount(v, lang());
  const standby = initStandbyCard({ t, lang, nameOf: (e) => ctx.nameOf?.(e), canEdit: () => ctx.canEdit?.() ?? false, editFlow: (f) => ctx.editFlow?.(f) });   // 🔌 Stromfresser

  /** Home Assistant's meters (once; again after a failure when the page opens) */
  function probe(force = false) {
    if (asking || (ha && !force)) return asking;
    askedAt = Date.now();
    asking = fetch('api/energy/meters').then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((x) => { ha = { meters: cleanMeters(x.meters), devices: Array.isArray(x.devices) ? x.devices : [], price: x.price || {},
        levels: Array.isArray(x.levels) ? x.levels : [], plugs: x.plugs && typeof x.plugs === 'object' ? x.plugs : {} }; haErr = false; })
      .catch(() => { ha = { meters: cleanMeters({}), devices: [], price: {}, levels: [], plugs: {} }; haErr = true; })
      .finally(() => { asking = null; ctx.changed(); });
    return asking;
  }
  const houseLayout = (id) => (id === ctx.houseId() ? ctx.layout() : layouts.get(id));
  async function loadHouse(id) {
    if (houseLayout(id)) return houseLayout(id);
    try { const r = await fetch(`api/layout?house=${encodeURIComponent(id)}`); if (r.ok) layouts.set(id, await r.json()); } catch { /* left out */ }
    return houseLayout(id);
  }
  /** what counts power, in every house: [{ key, bid, name, layout, house }] (a house, or each building of a house counted per building) */
  async function unitsAll() {
    const houses = ctx.houses(), many = houses.length > 1, lays = await Promise.all(houses.map((h) => loadHouse(h.id)));
    const out = houses.flatMap((h, i) => (lays[i] ? ctx.units(lays[i], h, many).map((u) => ({ ...u, house: h.id })) : []));
    return out.length ? out : ctx.units(ctx.layout(), { id: ctx.houseId(), name: '' }, false).map((u) => ({ ...u, house: ctx.houseId() }));
  }
  /** what the page shows: the unit chosen with a chip; else the building chosen at the top, with "🏘 Alle Gebäude" every building side by
   *  side (⚖ Vergleichen, the owner's choice "Beides getrennt"), else the house open */
  function choice(units) {
    if (units.length > 1 && (house === ALL || house === CMP)) return house;
    if (units.some((u) => u.key === house)) return house;
    const mine = units.filter((u) => u.house === ctx.houseId());
    if (mine.length > 1) return mine.find((u) => u.bid === ctx.shownBuilding?.())?.key || CMP;
    return mine[0]?.key ?? units[0]?.key ?? null;
  }
  /** the meters, devices and price of what is chosen: one house (or building) or all of them */
  function chosen(units, key) {
    if (key === ALL && units.length > 1) {
      const ms = units.map((u) => houseMeters(u.layout?.energy, ha.meters));
      return { meters: mergeMeters(ms.map((m) => m.meters)), own: ms.every((m) => m.own), devices: ms.some((m) => !m.own) ? ha.devices : [],
        price: priceOf(units[0]?.layout?.energy, ha.price) };
    }
    const u = units.find((x) => x.key === key) || units[0], hm = houseMeters(u?.layout?.energy, ha.meters);
    return { ...hm, devices: hm.own ? [] : ha.devices, plugs: ha.plugs || {}, price: priceOf(u?.layout?.energy, ha.price), building: !!u?.bid };
  }
  /** the batteries of what is chosen (#515): one house (or building), or every one (all together, ⚖ Vergleichen), each in its colour */
  function batteries(units, key) {
    const list = key === ALL || key === CMP ? units : units.filter((u) => u.key === key);
    return cardBatteries(list.map((u) => ({ id: u.key, name: u.name, layout: u.layout, ha: !houseMeters(u.layout?.energy, ha.meters).own })), ctx.states?.() || {}, ha.levels, ctx.nameOf);
  }
  /** the charge of the batteries through the period (api/energy/levels): asked again at most every 5 minutes; null when it failed */
  let lv = { sig: '', data: null, asking: null };
  function levels(p, list, now) {
    if (!list.length) return Promise.resolve(null);
    const period = levelPeriod(p.kind, p.start, now), ids = list.map((b) => b.id);
    const sig = `${ids.join()}|${+p.start}|${period}|${Math.floor(+now / 300000)}`;
    if (lv.sig === sig) return lv.asking || Promise.resolve(lv.data);
    const mine = { sig, data: null, asking: null };
    mine.asking = fetch('api/energy/levels', { method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ids, start: isoLocal(p.start), end: isoLocal(p.end), period }) })
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((x) => ({ stats: x.stats || {}, hist: x.hist || {}, at: Date.now() }))
      .catch(() => null)
      .then((d) => { mine.data = d; mine.asking = null; if (!d && lv === mine) lv = { sig: '', data: null, asking: null }; return d; });
    lv = mine;
    return mine.asking;
  }
  const batteryCard = initBatteryCard({ t, lang, states: () => ctx.states?.() || {}, label: (p, d, i) => label(p, d, i) });
  const batteryItem = (p, list, data, now) => batteryCard.item(p, list, data, levelPeriod(p.kind, p.start, now), now);

  /* ---- drawing ---- */
  function title(p) {
    const f = (o) => new Intl.DateTimeFormat(lang(), o);
    if (p.kind === 'day') return offset === 0 ? t('pe.today') : offset === -1 ? t('pe.yesterday') : f({ weekday: 'short', day: 'numeric', month: 'short' }).format(p.start);
    if (p.kind === 'week') { const last = new Date(+p.end - 1); return `${f({ day: 'numeric', month: 'short' }).format(p.start)} – ${f({ day: 'numeric', month: 'short', year: 'numeric' }).format(last)}`; }
    if (p.kind === 'month') return f({ month: 'long', year: 'numeric' }).format(p.start);
    return String(p.start.getFullYear());
  }
  function label(p, d, i) {
    if (p.kind === 'day') return i % 6 === 0 ? String(d.getHours()) : '';
    if (p.kind === 'week') return new Intl.DateTimeFormat(lang(), { weekday: 'short' }).format(d);
    if (p.kind === 'month') return [1, 8, 15, 22, 29].includes(d.getDate()) ? String(d.getDate()) : '';
    return new Intl.DateTimeFormat(lang(), { month: 'narrow' }).format(d);
  }
  /** opts (the glass designs, energyglass.js; shown only there by style.css): icon (a key of TILE_ICONS), ring (a percent: a ring) */
  function tile(name, value, unit, sub, color, opts = {}) {
    const b = make('div', 'tpCard peTile');
    const ic = TILE_ICONS[opts.icon];
    if (ic) { const i = make('i', 'peIcon', ic[0]); i.style.setProperty('--ic', ic[1]); i.setAttribute('aria-hidden', 'true'); b.append(i); }
    if (opts.ring != null) {
      const ns = 'http://www.w3.org/2000/svg', svg = document.createElementNS(ns, 'svg'), r = 30;
      svg.setAttribute('viewBox', '0 0 76 76'); svg.setAttribute('class', 'peRing'); svg.setAttribute('aria-hidden', 'true');
      const c = (cls, extra = {}) => { const n = document.createElementNS(ns, 'circle'); Object.entries({ cx: 38, cy: 38, r, class: cls, ...extra }).forEach(([k, v]) => n.setAttribute(k, v)); svg.append(n); };
      c('peRingTrack'); c('peRingArc', { 'stroke-dasharray': ringDash(opts.ring, r), transform: 'rotate(-90 38 38)' });
      const tx = document.createElementNS(ns, 'text'); tx.setAttribute('x', 38); tx.setAttribute('y', 44); tx.setAttribute('text-anchor', 'middle'); tx.setAttribute('class', 'peRingText');
      tx.textContent = `${Math.round(opts.ring)}%`; svg.append(tx);
      b.append(svg); b.classList.add('hasRing');
    }
    const h = make('div', 'peTileName');
    if (color) { const i = make('i', 'peSwatch'); i.style.background = color; h.append(i); }
    h.append(document.createTextNode(name));
    const v = make('div', 'peTileVal', value); v.append(make('small', '', ` ${unit}`));
    b.append(h, v);
    if (sub) b.append(make('div', 'peTileSub', sub));
    return b;
  }
  /** the bars: made itself at the bottom, from the grid on top, a 2 px gap between them; the name of each bar and its values under the
   *  finger or the mouse (bartip.js: a clear rectangle over the whole column) */
  function chart(p, rows, now) {
    const W = 640, H = 220, pad = 34, top = 12, bottom = 22, bw = (W - pad) / rows.length, max = barMax(rows);
    const y = (v) => H - bottom - (v / max) * (H - top - bottom);
    const ns = 'http://www.w3.org/2000/svg', svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.setAttribute('class', 'peChart'); svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', t('pe.chartAria'));
    const add = (tag, attrs, text) => { const n = document.createElementNS(ns, tag); Object.entries(attrs).forEach(([k, v]) => n.setAttribute(k, v)); if (text != null) n.textContent = text; svg.append(n); return n; };
    [0, max / 2, max].forEach((v) => {
      add('line', { x1: pad, x2: W, y1: y(v), y2: y(v), class: 'peGrid' });
      add('text', { x: pad - 6, y: y(v) + 4, class: 'peAxis', 'text-anchor': 'end' }, num(v));
    });
    // the glass designs: a soft area up to now instead of the bars (energyglass.js; style.css shows one or the other)
    const shownN = offset === 0 && now >= p.start && now < p.end ? elapsed(p.buckets, now) : rows.length;
    const area = areaPaths(rows, shownN, (i) => pad + (i + 0.5) * bw, y, H - bottom);
    if (area) {
      const id = `peG${++gradSeq}`, defs = document.createElementNS(ns, 'defs');
      defs.innerHTML = `<linearGradient id="${id}t" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6fb6ff" stop-opacity=".9"/><stop offset="1" stop-color="#2f6fd6" stop-opacity=".12"/></linearGradient>`
        + `<linearGradient id="${id}o" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffc24d" stop-opacity=".95"/><stop offset="1" stop-color="#ff8a00" stop-opacity=".15"/></linearGradient>`;
      const g = document.createElementNS(ns, 'g'); g.setAttribute('class', 'peArea'); g.setAttribute('aria-hidden', 'true'); g.append(defs);
      const path = (d, attrs) => { const n = document.createElementNS(ns, 'path'); n.setAttribute('d', d); Object.entries(attrs).forEach(([k, v]) => n.setAttribute(k, v)); g.append(n); };
      path(area.total, { fill: `url(#${id}t)` }); path(area.own, { fill: `url(#${id}o)` });
      path(area.totalLine, { fill: 'none', class: 'peAreaLine', stroke: '#7cc0ff' }); path(area.ownLine, { fill: 'none', class: 'peAreaLine', stroke: '#ffc24d' });
      const dot = document.createElementNS(ns, 'circle');
      Object.entries({ cx: area.end[0], cy: area.end[1], r: 5, class: 'peAreaDot' }).forEach(([k, v]) => dot.setAttribute(k, v)); g.append(dot);
      svg.append(g);
    }
    rows.forEach((r, i) => {
      const x = pad + i * bw + Math.min(3, bw * 0.15), w = Math.max(1, bw - 2 * Math.min(3, bw * 0.15)), g = document.createElementNS(ns, 'g');
      const grid = Math.max(0, r.use - r.own), base = H - bottom;
      g.dataset.tip = `${barName(p, p.buckets[i])}: ${num(r.use)} kWh\n${t('pe.own')} ${num(r.own)} · ${t('pe.grid')} ${num(grid)}`;
      const hit = document.createElementNS(ns, 'rect');
      Object.entries({ x: pad + i * bw, y: top, width: bw, height: H - top - bottom, class: 'btHit' }).forEach(([k, v]) => hit.setAttribute(k, v));
      g.append(hit);
      const rect = (y0, y1, fill, round) => {
        const h = y0 - y1;
        if (h <= 0.4) return;
        const n = document.createElementNS(ns, 'path'), rr = round ? Math.min(4, w / 2, h) : 0;
        n.setAttribute('d', `M${x} ${y0} V${y1 + rr} q0 -${rr} ${rr} -${rr} h${w - 2 * rr} q${rr} 0 ${rr} ${rr} V${y0} Z`);
        n.setAttribute('fill', fill); n.setAttribute('class', 'peBar'); g.append(n);
      };
      const yOwn = y(r.own);
      rect(base, yOwn, OWN, grid <= 0.0005);
      if (grid > 0.0005) rect(yOwn - (r.own > 0.0005 ? 2 : 0), y(r.own + grid) , GRID, true);
      if (!r.use) add('rect', { x, y: base - 2, width: w, height: 2, class: 'peEmpty' });
      svg.append(g);
      const lb = label(p, p.buckets[i], i);
      if (lb) add('text', { x: x + w / 2, y: H - 6, class: 'peAxis', 'text-anchor': 'middle' }, lb);
    });
    if (offset === 0 && now >= p.start && now < p.end) {
      const n = elapsed(p.buckets, now), x = pad + (n - 0.5) * bw;
      add('line', { x1: x, x2: x, y1: top - 4, y2: H - bottom, class: 'peNow' });
      add('text', { x: x + 4, y: top + 6, class: 'peNowText' }, t('pe.now'));
    }
    return svg;
  }
  const barName = (p, d) => (p.kind === 'day' ? `${d.getHours()}:00` : p.kind === 'year' ? new Intl.DateTimeFormat(lang(), { month: 'long' }).format(d)
    : new Intl.DateTimeFormat(lang(), { weekday: 'short', day: 'numeric', month: 'short' }).format(d));

  let heads = { units: [], key: null };            // what the chips at the top offer and which one is on (set by render)
  function head() {
    const h = make('div', 'tpHead');
    h.append(setIconText(make('h2'), `⚡ ${t('tab.energy')}`));
    const { units, key } = heads;
    if (units.length > 1) {
      const row = make('div', 'peChips');
      [...units.map((x) => [x.key, x.bid ? `🏠 ${x.name}` : x.name, x.bid]), [ALL, t('pe.allHouses')], [CMP, `⚖ ${t('pe.compare')}`]].forEach(([id, name, bid]) => {
        const b = btn(`tpChip${key === id ? ' on' : ''}`, name, () => { house = id; render(true); });
        b.dataset.house = id; if (bid) b.dataset.building = bid; row.append(b);
      });
      h.append(row);
    }
    const kinds = make('div', 'peChips peKinds');
    KINDS.forEach((k) => { const b = btn(`tpChip${kind === k ? ' on' : ''}`, t(`pe.kind.${k}`), () => { kind = k; offset = 0; render(true); }); b.dataset.kind = k; kinds.append(b); });
    h.append(kinds);
    return h;
  }
  function nav(p, note) {
    const row = make('div', 'peNav');
    const back = btn('tpChip', '‹', () => { offset--; render(true); }); back.title = t('pe.back'); back.dataset.nav = 'back';
    const fwd = btn('tpChip', '›', () => { offset = Math.min(0, offset + 1); render(true); }); fwd.title = t('pe.forward'); fwd.dataset.nav = 'fwd'; fwd.disabled = offset >= 0;
    row.append(back, make('b', 'pePeriod', title(p)), fwd);
    if (note) row.append(make('small', 'tpSub', note));
    return row;
  }
  function empty(text) {
    el.replaceChildren(head(), make('div', 'tpCard peEmptyCard', text));
  }

  async function render(force = false) {
    const me = ++run;
    if (force) forced = true;
    if (!ha || (haErr && force)) await probe(true);
    if (me !== run) return;
    const sb = ctx.shownBuilding?.() ?? null;
    if (sb !== lastShown) { lastShown = sb; house = null; }    // another building at the top: the page shows it
    const units = await unitsAll();
    if (me !== run) return;
    const key = choice(units);
    heads = { units, key };
    if (key === CMP && units.length > 1) { await renderCompare(me, units); return; }
    const c = chosen(units, key), bats = batteries(units, key);
    if (!hasMeters(c.meters) && !bats.length) { drawn = ''; empty(haErr ? t('pe.noHa') : t('pe.noMeters')); return; }
    const now = new Date(), p = periodRange(kind, offset, now), prev = periodRange(kind, offset - 1, now);
    const ids = meterIds(c.meters, c.devices);
    const sig = `${key}|${kind}|${offset}|${ids.join()}|${bats.map((b) => b.id).join()}|${Math.floor(+now / 300000)}`;      // again at most every 5 minutes
    if (!forced && sig === drawn) return;
    if (!hasMeters(c.meters)) {                    // only batteries (#515): their card alone
      const lvData = await levels(p, bats, now);
      if (me !== run) return;
      drawn = sig; forced = false;
      const grid = make('div', 'peBoard');
      el.replaceChildren(head(), nav(p, ''), grid);
      ctx.board.fill('energy', grid, [batteryItem(p, bats, lvData, now)], { min: 280 });
      return;
    }
    let data, lvData;
    try {
      const [r, l] = await Promise.all([fetch('api/energy/stats', { method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ids, start: isoLocal(prev.start), end: isoLocal(p.end), period: p.period }) }), levels(p, bats, now)]);
      if (!r.ok) throw new Error(String(r.status));
      data = await r.json(); lvData = l;
    } catch { if (me === run) empty(t('pe.noHa')); return; }
    if (me !== run) return;
    drawn = sig; forced = false;
    const stats = data.stats || {}, statUnits = data.units || {};
    const rows = bars(stats, c.meters, p.buckets, p.end), prevRows = bars(stats, c.meters, prev.buckets, prev.end);
    const cur = totals(rows), n = offset === 0 ? elapsed(p.buckets, now) : prevRows.length, before = totals(prevRows, n);
    const money = cost(cur, c.price);
    const out = [head(), nav(p, c.own ? t(c.building ? 'pe.ownMetersB' : 'pe.ownMeters') : t('pe.haMeters'))], items = [];
    const tiles = make('div', 'peTiles');
    const prevText = (v) => t(`${offset === 0 ? 'pe.prev' : 'pe.prevFull'}.${p.kind}`, { v: num(v) });   // the period before: so far, or whole
    tiles.append(tile(t('pe.used'), num(cur.use), 'kWh', prevText(before.use), null, { icon: 'used' }));
    const m = c.meters;
    if (m.solar.length) tiles.append(tile(t('pe.solar'), num(cur.solar), 'kWh', m.to.length ? t('pe.solarOut', { v: num(cur.to) }) : '', OWN, { icon: 'solar' }));
    if (m.from.length) tiles.append(tile(t('pe.fromGrid'), num(cur.from), 'kWh', m.to.length ? t('pe.fedIn', { v: num(cur.to) }) : '', GRID, { icon: 'fromGrid' }));
    if (cur.autarky != null && (m.solar.length || m.batOut.length)) tiles.append(tile(t('pe.autarky'), String(cur.autarky), '%', t('pe.autarkySub'), null, { ring: cur.autarky }));
    if (money) tiles.append(tile(t('pe.cost'), money.net.toLocaleString(lang(), { minimumFractionDigits: 2, maximumFractionDigits: 2 }), '€',
      money.sell ? t('pe.costSub', { v: money.sell.toLocaleString(lang(), { minimumFractionDigits: 2, maximumFractionDigits: 2 }) }) : '', null, { icon: 'cost' }));
    items.push({ key: 'tiles', el: tiles, width: 4 });
    const card = make('div', 'tpCard peChartCard');
    card.append(make('h3', 'peH', t(`pe.chart.${p.kind}`)), withBarTips(chart(p, rows, now)));
    const legend = make('div', 'peLegend');
    [[OWN, t('pe.legendOwn')], [GRID, t('pe.legendGrid')]].forEach(([col, txt]) => { const s = make('span'); const i = make('i', 'peSwatch'); i.style.background = col; s.append(i, document.createTextNode(txt)); legend.append(s); });
    legend.append(make('span', 'tpSub', 'kWh'));
    card.append(legend);
    items.push({ key: 'chart', el: card, width: 3 });
    items.push(batteryItem(p, bats, lvData, now));
    const top = topDevices(stats, c.devices, p.start, p.end);
    if (top.length) {
      const box = make('div', 'tpCard peTop');
      box.append(make('h3', 'peH', t('pe.top')));
      const max = top[0].kwh;
      top.forEach((d) => {
        const r = make('div', 'peTopRow');
        const bar = make('span', 'peTopBar'); const fill = make('i'); fill.style.width = `${Math.round((d.kwh / max) * 100)}%`; bar.append(fill);
        r.append(make('span', 'peTopName', d.name || d.id), bar, make('b', '', `${num(d.kwh)} kWh`));
        box.append(r);
      });
      items.push({ key: 'top', el: box, width: 1 });
    }
    items.push(standby.item(c));                     // 🔌 Stromfresser: what the house draws at night (standbycard.js)
    const more = make('div', 'peTiles');
    [['gas', '🔥'], ['water', '💧']].forEach(([k, icon]) => {
      if (!m[k].length) return;
      const unit = statUnits[m[k][0]] || (k === 'water' ? 'm³' : 'kWh');
      more.append(tile(`${icon} ${t(`pe.${k}`)}`, num(cur[k]), unit, prevText(before[k])));
    });
    if (more.childElementCount) items.push({ key: 'more', el: more, width: 4 });
    const grid = make('div', 'peBoard');
    el.replaceChildren(...out, grid);
    ctx.board.fill('energy', grid, items, { min: 280 });
  }
  /** ⚖ Vergleichen (#495): every house with its own meters side by side; the statistics again at most every 5 minutes, the power now with
   *  every update (only the cards that show it are drawn again) */
  async function renderCompare(me, units) {
    const list = compareMeters(units.map((u) => ({ id: u.key, name: u.name, energy: u.layout?.energy })), ha.meters, ha.price);
    const ids = [...new Set(list.flatMap((h) => meterIds(h.meters)))], bats = batteries(units, CMP);
    if (!ids.length && !bats.length) { drawn = ''; cmp = null; empty(haErr ? t('pe.noHa') : t('pe.noMeters')); return; }
    const now = new Date(), p = periodRange(kind, offset, now);
    const sig = `${CMP}|${kind}|${offset}|${ids.join()}|${Math.floor(+now / 300000)}`;
    if (forced || sig !== drawn || !cmp || !cmpGrid || !el.contains(cmpGrid)) {
      let data = { stats: {} };
      try {
        if (ids.length) {
          const r = await fetch('api/energy/stats', { method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ ids, start: isoLocal(p.start), end: isoLocal(p.end), period: p.period }) });
          if (!r.ok) throw new Error(String(r.status));
          data = await r.json();
        }
      } catch { if (me === run) empty(t('pe.noHa')); return; }
      if (me !== run) return;
      drawn = sig; forced = false; cmp = { p, stats: data.stats || {} };
      cmpGrid = make('div', 'peBoard');
      el.replaceChildren(head(), nav(p, t(units.some((u) => u.bid) ? 'pe.cmp.noteB' : 'pe.cmp.note')), cmpGrid);
    }
    const lvData = await levels(cmp.p, bats, now);
    if (me !== run) return;
    const c = compareHouses(list, cmp.stats, cmp.p.buckets, cmp.p.end);
    const items = ids.length ? compare.items(cmp.p, c, Object.fromEntries(units.map((u) => [u.key, u.layout])), now) : [];
    ctx.board.fill('energy', cmpGrid, [...items, batteryItem(cmp.p, bats, lvData, now)], { min: 280 });
  }
  const compare = initEnergyCompare({ t, lang, states: () => ctx.states?.() || {}, label, barName });
  return {
    render: () => render(true), update: () => render(false),
    has: () => {
      if (!ha || (haErr && Date.now() - askedAt > 300000)) probe(true);           // Home Assistant was not there: ask again every 5 minutes
      return ctx.units(ctx.layout(), { id: ctx.houseId() }, false).some((u) => {      // the house, or one of its buildings (4.70.0)
        const hm = houseMeters(u.layout?.energy, ha?.meters);
        return hasMeters(hm.meters) || houseBatteries(u.layout, ctx.states?.() || {}, hm.own ? [] : ha?.levels, ctx.nameOf).length > 0;   // or only a battery (#515)
      });
    },
    reset: () => { run++; drawn = ''; house = null; cmp = null; cmpGrid = null; heads = { units: [], key: null }; lv = { sig: '', data: null, asking: null }; },
    probe,
  };
}
