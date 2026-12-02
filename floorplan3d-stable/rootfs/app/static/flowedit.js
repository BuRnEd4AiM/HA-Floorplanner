/* The editor of an own routine "Wenn … dann …" (#546, the owner: "so ähnlich wie Node-RED, bloß halt in unserem Dashboard"; picture
 * docs/ideen-4.28/5-wenn-dann.jpg): on the left the blocks to tap (Wenn, Nur wenn, Warten, Dann), in the middle the routine's lanes as
 * blocks joined by lines like a Node-RED flow (actions that follow each other stand under each other: they happen at once), on the right
 * what the chosen block does (its devices, its times, its values), below the routine in words. Green ticks on the blocks show what ran last
 * and when, a purple one what is waiting now. "▶ Jetzt ausprobieren" does every action at once; "✓ Speichern" only when every block has
 * what it needs. Where the blocks stand, the words and whether a block is complete come from rules.js (tested). "🏠 Home Assistant" (#548,
 * the owner: "es soll dann auch eine echte Home Assistant Automatisierung … daraus werden"): saving writes it as automations of Home
 * Assistant (haflows.py), which runs it; "⚙️ Add-on": the add-on runs it (flows.py). What became of it in Home Assistant is said under the
 * top bar (saved, cannot be done there, changed in Home Assistant: overwrite?). "🎉 Besonderer Tag" (the owner, 2026-11-01: "an Heiligabend
 * soll zum Beispiel der Rollladen nicht ganz hochfahren"): a condition on the special days of the window "📅 Besondere Tage"
 * (specialdaysui.js); at a trigger "An besonderen Tagen anders" makes a lane two: as it was on all other days, a copy on those days. */
import { blockWords, laneWords, laneLayout, newBlock, newId, flowReady, blockReady, groupOf, TRIGGERS, duration, hhmm, autoId, syncWords, haEditUrl, LIGHT_LEVELS, seasonAnchor, seasonOffset } from './rules.js';
import { splitLane, dayName, dayIcon, which } from './specialdays.js';
import { sunNow as skySun } from './sky.js';
import { keepScroll as keepScrollOf, showInList } from './scrollkeep.js';

const PALETTE = [
  ['when', [['state', { to: 'open' }, '🪟', 'fe.p.open'], ['state', { to: 'on' }, '🏃', 'fe.p.on'], ['time', null, '🕐', 'fe.p.time'], ['sun', null, '🌇', 'fe.p.sun'], ['light', null, '🌗', 'fe.p.light'],
    ['presence', null, '👤', 'fe.p.presence'], ['num', null, '🌡', 'fe.p.num'], ['button', null, '🔘', 'fe.p.button']]],
  ['and', [['if_time', null, '🕐', 'fe.p.ifTime'], ['if_days', null, '📅', 'fe.p.ifDays'], ['if_home', null, '🏠', 'fe.p.ifHome'], ['if_outside', null, '🌡', 'fe.p.ifOutside'],
    ['if_sun', null, '🌙', 'fe.p.ifSun'], ['if_special', null, '🎉', 'fe.p.ifSpecial'], ['if_state', null, '💡', 'fe.p.ifState'], ['if_num', null, '📈', 'fe.p.ifNum']]],
  ['wait', [['hold', null, '⏱', 'fe.p.hold'], ['wait', null, '⏳', 'fe.p.wait']]],
  ['then', [['heat', null, '🔥', 'fe.p.heat'], ['switch', null, '💡', 'fe.p.switch'], ['cover', null, '🪟', 'fe.p.cover'], ['run', null, '🎬', 'fe.p.run'],
    ['notify', null, '🔔', 'fe.p.notify'], ['restore', null, '↩', 'fe.p.restore']]],
];
const GROUP_COLOR = { when: '#f5c542', and: '#6cbcf5', wait: '#b892e8', then: '#5cc472' };
const DOMS = {
  state: ['binary_sensor', 'light', 'switch', 'input_boolean', 'cover', 'lock', 'media_player', 'fan', 'climate'], num: ['sensor', 'number', 'input_number'],
  if_state: ['binary_sensor', 'light', 'switch', 'input_boolean', 'cover', 'lock', 'media_player', 'fan', 'climate', 'alarm_control_panel'],
  if_num: ['sensor', 'number', 'input_number'], switch: ['light', 'switch', 'fan', 'input_boolean', 'media_player'], heat: ['climate'], cover: ['cover'],
  run: ['scene', 'script'], restore: ['light', 'switch', 'fan', 'input_boolean', 'media_player', 'climate', 'cover'], presence: ['person'],
};
const SIZES = [30, 60, 120, 300, 600, 1800, 3600];
const MAX_LANES = 4, MAX_BLOCKS = 12;

/** ctx: t, lang(), entities() ([{ entity_id, name }]), states(), nameOf(entity), rules (rulesstore.js), canEdit(), days (specialdaysui.js: the
 *  window "📅 Besondere Tage") */
export function initFlowEdit(ctx) {
  const { t } = ctx;
  let dlg = null, draft = null, sel = null, dirty = false, flash = '', timer = 0, drawnSig = '', search = '';   // sel: { l (lane), i (block) }
  let sync = null;                                     // what saving it in Home Assistant came to (rules.js syncWords)
  let splitIds = [];                                   // "An besonderen Tagen anders": the days chosen at the trigger ([]: any)
  const make = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const btn = (cls, text, on, title) => { const b = make('button', cls, text); b.type = 'button'; if (title) b.title = title; b.addEventListener('click', on); return b; };
  const specials = () => ctx.rules.get()?.days || [];               // 📅 the special days (specialdays.js)
  const wctx = () => ({ t, lang: ctx.lang(), nameOf: ctx.nameOf, states: ctx.states(), days: specials(), today: new Date() });
  const now = () => Math.round(Date.now() / 1000);
  const change = (fn) => { fn(); dirty = true; draw(); };
  const saved = () => (ctx.rules.get()?.flows || []).find((f) => f.id === draft?.id) || null;

  /* ---- changing the routine ---- */
  function laneId() { for (let n = 1; n <= MAX_LANES; n++) if (!draft.lanes.some((l) => l.id === `l${n}`)) return `l${n}`; return `l${Date.now() % 1000}`; }
  function add(k, extra) {
    const b = { ...newBlock(k), ...(extra || {}) };
    change(() => {
      if (TRIGGERS.includes(k)) {                       // a trigger starts a lane of its own
        if (draft.lanes.length >= MAX_LANES) { flash = t('fe.maxLanes'); return; }
        draft.lanes.push({ id: laneId(), blocks: [b] });
        sel = { l: draft.lanes.length - 1, i: 0 };
        return;
      }
      if (!draft.lanes.length) { flash = t('fe.triggerFirst'); return; }
      const l = sel ? sel.l : draft.lanes.length - 1, lane = draft.lanes[l];
      if (lane.blocks.length >= MAX_BLOCKS) { flash = t('fe.maxBlocks'); return; }
      const at = sel && sel.l === l ? sel.i + 1 : lane.blocks.length;
      lane.blocks.splice(at, 0, b);
      sel = { l, i: at };
    });
  }
  function move(d) {
    const lane = draft.lanes[sel.l], j = sel.i + d;
    if (sel.i === 0 || j < 1 || j >= lane.blocks.length) return;
    change(() => { [lane.blocks[sel.i], lane.blocks[j]] = [lane.blocks[j], lane.blocks[sel.i]]; sel = { l: sel.l, i: j }; });
  }
  function remove() {
    change(() => {
      const lane = draft.lanes[sel.l];
      if (sel.i === 0) draft.lanes.splice(sel.l, 1);   // without its trigger a lane is no lane
      else lane.blocks.splice(sel.i, 1);
      sel = null;
    });
  }
  const set = (fn) => change(() => fn(draft.lanes[sel.l].blocks[sel.i]));

  /* ---- the pieces of the panel on the right ---- */
  function chips(options, value, pick, data) {
    const box = make('div', 'feChips'); if (data) box.dataset.field = data;
    options.forEach(([v, text]) => { const b = btn(`tpChip${v === value ? ' on' : ''}`, text, () => pick(v)); b.dataset.value = String(v); box.append(b); });
    return box;
  }
  function field(label, el) { const f = make('div', 'feField'); f.append(make('label', '', label), el); return f; }
  function number(v, setV, { step = 1, min = -1e6, max = 1e6, data } = {}) {
    const i = make('input', 'feNum'); i.type = 'number'; i.value = v; i.step = step; i.min = min; i.max = max; if (data) i.dataset.field = data;
    i.addEventListener('change', () => { const n = Number(i.value); if (Number.isFinite(n)) setV(Math.max(min, Math.min(max, n))); });
    return i;
  }
  function time(v, setV, data) {
    const i = make('input', 'hrTime'); i.type = 'time'; i.value = v; if (data) i.dataset.field = data;
    i.addEventListener('change', () => { if (/^\d{2}:\d{2}$/.test(i.value)) setV(i.value); });
    return i;
  }
  function days(v, setV) {
    const names = Array.from({ length: 7 }, (_, d) => { try { return new Intl.DateTimeFormat(ctx.lang(), { weekday: 'short' }).format(new Date(2026, 9, 26 + d)).replace('.', ''); } catch { return String(d); } });
    const box = make('div', 'feChips'); box.dataset.field = 'days';
    names.forEach((n, d) => { const b = btn(`tpChip${v.includes(d) ? ' on' : ''}`, n, () => setV(v.includes(d) ? v.filter((x) => x !== d) : [...v, d].sort())); b.dataset.value = String(d); box.append(b); });
    return box;
  }
  /** a list of devices of some domains to pick from: one (single) or several */
  function picker(doms, chosen, single, pick) {
    const box = make('div', 'fePick');
    const q = make('input', 'feSearch'); q.type = 'search'; q.placeholder = t('fe.search'); q.value = search; q.dataset.field = 'search';
    const list = make('div', 'fePickList');
    const fill = () => {
      const needle = search.trim().toLowerCase();
      const all = ctx.entities().filter((e) => doms.includes(e.entity_id.split('.')[0]));
      const hit = (e) => !needle || (e.name || '').toLowerCase().includes(needle) || e.entity_id.includes(needle);
      const rows = [...all.filter((e) => chosen.includes(e.entity_id)), ...all.filter((e) => !chosen.includes(e.entity_id) && hit(e)).slice(0, 60)];
      list.replaceChildren(...rows.map((e) => {
        const r = make('label', `fePickRow${chosen.includes(e.entity_id) ? ' on' : ''}`); r.dataset.entity = e.entity_id;
        const cb = make('input'); cb.type = single ? 'radio' : 'checkbox'; cb.checked = chosen.includes(e.entity_id); cb.name = 'fePick';
        cb.addEventListener('change', () => { picked = e.entity_id; pick(single ? [e.entity_id] : cb.checked ? [...chosen, e.entity_id] : chosen.filter((x) => x !== e.entity_id)); });
        r.append(cb, make('span', '', e.name || e.entity_id), make('small', '', e.entity_id));
        return r;
      }));
      if (!rows.length) list.append(make('p', 'tpSub', t('fe.nothingFound')));
    };
    q.addEventListener('input', () => { search = q.value; fill(); });
    fill();
    box.append(q, list);
    return box;
  }
  function dur(v, setV) {
    const box = make('div', '');
    box.append(chips(SIZES.map((s) => [s, duration(s, t)]), v, setV, 'duration'));
    box.append(field(t('fe.minutes'), number(Math.round(v / 60), (m) => setV(Math.max(1, m) * 60), { min: 1, max: 1440, data: 'minutes' })));
    return box;
  }
  const canSame = (l) => ['state'].includes(draft.lanes[l].blocks[0].k);
  /** the special days to tap (📅 specialdays.js): "Jeder besondere Tag" (none chosen) and every day of the list; "📅 Tage verwalten …" */
  function dayChips(chosen, pick) {
    const box = make('div', 'feChips'); box.dataset.field = 'days';
    const any = btn(`tpChip${chosen.length ? '' : ' on'}`, t('sd.anyDayChip'), () => pick([])); any.dataset.value = '';
    box.append(any);
    specials().forEach((d) => {
      const on = chosen.includes(d.id);
      const b = btn(`tpChip${on ? ' on' : ''}`, `${dayIcon(d)} ${dayName(d, t, ctx.lang(), ctx.nameOf)}`, () => pick(on ? chosen.filter((x) => x !== d.id) : [...chosen, d.id]));
      b.dataset.value = d.id;
      box.append(b);
    });
    return box;
  }
  function manageDays() {
    const b = btn('bdBtn', `📅 ${t('sd.manage')}`, () => ctx.days?.open(() => draw())); b.dataset.act = 'feDays';
    return b;
  }
  /** "An besonderen Tagen anders" at a trigger: the lane as it is on all other days, a copy on the chosen days (specialdays.splitLane) */
  function splitBox(l) {
    const box = make('div', 'feSplit');
    box.append(make('h6', '', `🎉 ${t('fe.split.title')}`), make('p', 'tpSub', t('fe.split.help')));
    if (!specials().length) { box.append(make('p', 'tpSub', t('fe.special.none')), manageDays()); return box; }
    splitIds = splitIds.filter((id) => specials().some((d) => d.id === id));
    box.append(dayChips(splitIds, (v) => { splitIds = v; draw(); }));
    const go = btn('bdBtn primary', `＋ ${t('fe.split.go')}`, () => {
      const lanes = splitLane(draft.lanes, l, splitIds, laneId(), { maxLanes: MAX_LANES, maxBlocks: MAX_BLOCKS });
      if (!lanes) { flash = draft.lanes.length >= MAX_LANES ? t('fe.maxLanes') : t('fe.maxBlocks'); draw(); return; }
      change(() => {
        draft.lanes = lanes;
        const copy = draft.lanes[l + 1];
        const act = copy.blocks.findIndex((b, i) => i > 1 && groupOf(b.k) === 'then');
        sel = { l: l + 1, i: act > 0 ? act : 1 };          // what the copy does is what changes: it is chosen right away
        flash = t('fe.split.done');
        splitIds = [];
      });
    });
    go.dataset.act = 'feSplit';
    go.disabled = draft.lanes.length >= MAX_LANES || draft.lanes[l].blocks.length >= MAX_BLOCKS;
    box.append(go, manageDays());
    return box;
  }

  function panel() {
    const box = make('div', 'feProps');
    if (!sel || !draft.lanes[sel.l]?.blocks[sel.i]) {
      box.append(make('h5', '', t('fe.pickTitle')), make('p', 'tpSub', t('fe.pickHelp')));
      return box;
    }
    const b = draft.lanes[sel.l].blocks[sel.i], w = blockWords(b, wctx());
    const head = make('h5', '', `${w.icon} ${t(`fe.kind.${b.k}`)}`);
    box.append(head);
    const f = [];
    const same = (on) => { const lab = make('label', 'feSame'); const cb = make('input'); cb.type = 'checkbox'; cb.checked = !!b.same; cb.dataset.field = 'same';
      cb.addEventListener('change', () => set((x) => { x.same = cb.checked; if (cb.checked) x.ents = []; })); lab.append(cb, make('span', '', t('fe.sameRoom'))); return on ? lab : null; };
    switch (b.k) {
      case 'state':
        f.push(field(t('fe.when'), chips([['open', t('fl.to.open')], ['closed', t('fl.to.closed')], ['on', t('fl.to.on')], ['off', t('fl.to.off')], ['any', t('fl.to.any')]], b.to, (v) => set((x) => { x.to = v; }), 'to')));
        f.push(field(t('fe.devices'), picker(DOMS.state, b.ents, false, (v) => set((x) => { x.ents = v.slice(0, 20); }))));
        break;
      case 'num': case 'if_num':
        f.push(field(t('fe.device'), picker(DOMS.num, b.ent ? [b.ent] : [], true, (v) => set((x) => { x.ent = v[0]; }))));
        f.push(field(t('fe.op'), chips([['above', t('fl.op.above')], ['below', t('fl.op.below')]], b.op, (v) => set((x) => { x.op = v; }), 'op')));
        f.push(field(t('fe.value'), number(b.v, (v) => set((x) => { x.v = v; }), { step: 0.5, data: 'v' })));
        break;
      case 'time': {
        /* 🌗 "an der Helligkeit orientieren" (the owner, 2026-11-19): the time keeps its distance to today's sunset / sunrise, so it moves
           with the season; what is typed is meant for today */
        const sunNow = () => {                      // sun.sun of Home Assistant, without it worked out from the clock (the demo)
          const x = skySun(ctx.states(), new Date()), iso = (d) => (d ? d.toISOString() : null);
          return { sun: { rise: iso(x.rise), set: iso(x.set) } };
        };
        const anchorAt = (x) => { const a = seasonAnchor(x.at, sunNow()); if (a) Object.assign(x, a); else { delete x.season; delete x.anchor; delete x.ref; } };
        f.push(field(t('fe.at'), time(b.at, (v) => set((x) => { x.at = v; if (x.season) anchorAt(x); }), 'at')), field(t('fe.days'), days(b.days, (v) => set((x) => { x.days = v; }))));
        const lab = make('label', 'feSame'); const cb = make('input'); cb.type = 'checkbox'; cb.checked = !!b.season; cb.dataset.field = 'season';
        const known = !!seasonAnchor(b.at, sunNow());
        cb.disabled = !known && !b.season;
        cb.addEventListener('change', () => set((x) => { if (cb.checked) { x.season = true; anchorAt(x); } else { delete x.season; delete x.anchor; delete x.ref; } }));
        lab.append(cb, make('span', '', `🌗 ${t('fe.season')}`));
        f.push(lab);
        const off = seasonOffset(b);
        f.push(make('p', 'tpSub', off != null ? t(`fe.season.now.${off >= 0 ? 'after' : 'before'}.${b.anchor}`, { d: duration(Math.abs(off) * 60, t) })
          : known ? t('fe.season.help') : t('fe.season.noSun')));
        break;
      }
      case 'light': {
        const lv = LIGHT_LEVELS.map((e) => [e, t(`fl.lvl.${e}`)]);
        f.push(field(t('fe.when'), chips([['dark', t('fe.light.dark')], ['bright', t('fe.light.bright')]], b.to, (v) => set((x) => { x.to = v; }), 'to')));
        f.push(field(t('fe.light.level'), chips(lv, b.e, (v) => set((x) => { x.e = v; }), 'e')), make('p', 'tpSub', t('fe.light.help')));
        break;
      }
      case 'sun':
        f.push(field(t('fe.sun'), chips([['set', t('fl.b.sun.set')], ['rise', t('fl.b.sun.rise')]], b.ev, (v) => set((x) => { x.ev = v; }), 'ev')));
        f.push(field(t('fe.offset'), number(b.off, (v) => set((x) => { x.off = Math.round(v); }), { step: 5, min: -180, max: 180, data: 'off' })));
        break;
      case 'presence': {
        f.push(field(t('fe.when'), chips(['arrive', 'leave', 'all_away', 'first_home'].map((v) => [v, t(`fl.pres.${v}`)]), b.ev, (v) => set((x) => { x.ev = v; }), 'ev')));
        const persons = ctx.entities().filter((e) => e.entity_id.startsWith('person.'));
        if (['arrive', 'leave'].includes(b.ev)) f.push(field(t('fe.who'), chips([['', t('fl.somebody')], ...persons.map((p) => [p.entity_id, p.name || p.entity_id])], b.who, (v) => set((x) => { x.who = v; }), 'who')));
        break;
      }
      case 'button': f.push(make('p', 'tpSub', t('fe.buttonHelp'))); break;
      case 'if_time': f.push(field(t('fe.from'), time(b.from, (v) => set((x) => { x.from = v; }), 'from')), field(t('fe.to'), time(b.to, (v) => set((x) => { x.to = v; }), 'to'))); break;
      case 'if_days': f.push(field(t('fe.days'), days(b.days, (v) => set((x) => { x.days = v; })))); break;
      case 'if_home': {
        const persons = ctx.entities().filter((e) => e.entity_id.startsWith('person.'));
        f.push(field(t('fe.who'), chips([['', t('fl.b.somebodyHome')], ['nobody', t('fl.b.nobody')], ...persons.map((p) => [p.entity_id, p.name || p.entity_id])], b.who, (v) => set((x) => { x.who = v; }), 'who')));
        break;
      }
      case 'if_state':
        f.push(field(t('fe.device'), picker(DOMS.if_state, b.ent ? [b.ent] : [], true, (v) => set((x) => { x.ent = v[0]; }))));
        f.push(field(t('fe.is'), chips([['on', t('fl.is.on')], ['off', t('fl.is.off')], ['open', t('fl.is.open')], ['closed', t('fl.is.closed')]], b.is, (v) => set((x) => { x.is = v; }), 'is')));
        break;
      case 'if_outside':
        f.push(field(t('fe.op'), chips([['below', t('fl.op.colder')], ['above', t('fl.op.warmer')]], b.op, (v) => set((x) => { x.op = v; }), 'op')));
        f.push(field(t('fe.value'), number(b.v, (v) => set((x) => { x.v = v; }), { step: 1, min: -50, max: 60, data: 'v' })));
        break;
      case 'if_sun':
        f.push(field(t('fe.is'), chips([['dark', t('fl.b.sun.dark')], ['light', t('fl.b.sun.light')]], b.is, (v) => set((x) => { x.is = v; }), 'is')));
        f.push(field(t('fe.light.level'), chips([['', t('fe.light.horizon')], ...LIGHT_LEVELS.map((e) => [e, t(`fl.lvl.${e}`)])], LIGHT_LEVELS.includes(b.e) ? b.e : '',
          (v) => set((x) => { if (v === '') delete x.e; else x.e = v; }), 'e')));
        break;
      case 'if_special': {                          // 🎉 today is (not) one of the special days (📅 Besondere Tage)
        f.push(field(t('fe.special.when'), chips([['yes', t('fe.special.yes')], ['no', t('fe.special.no')]], b.is, (v) => set((x) => { x.is = v; }), 'is')));
        if (specials().length) f.push(field(t('fe.special.days'), dayChips(b.days, (v) => set((x) => { x.days = v; }))));
        else f.push(make('p', 'tpSub', t('fe.special.none')));
        const now = which(specials(), new Date(), ctx.states()).map((id) => specials().find((d) => d.id === id));
        f.push(make('p', 'tpSub', now.length ? t('sd.todayIs', { days: now.map((d) => `${dayIcon(d)} ${dayName(d, t, ctx.lang(), ctx.nameOf)}`).join(', ') }) : t('sd.todayNone')));
        f.push(manageDays());
        break;
      }
      case 'hold': f.push(make('p', 'tpSub', t('fe.holdHelp')), field(t('fe.duration'), dur(b.s, (v) => set((x) => { x.s = v; })))); break;
      case 'wait': f.push(field(t('fe.duration'), dur(b.s, (v) => set((x) => { x.s = v; })))); break;
      case 'switch':
        f.push(field(t('fe.do'), chips([['on', t('fl.do.on')], ['off', t('fl.do.off')], ['toggle', t('fl.do.toggle')]], b.do, (v) => set((x) => { x.do = v; if (v !== 'on') delete x.pct; }), 'do')));
        if (b.do === 'on') f.push(field(t('fe.pct'), number(b.pct || 100, (v) => set((x) => { x.pct = Math.max(1, Math.min(100, Math.round(v))); }), { min: 1, max: 100, data: 'pct' })));
        { const s = same(canSame(sel.l)); if (s) f.push(s); }
        if (!b.same) f.push(field(t('fe.devices'), picker(DOMS.switch, b.ents, false, (v) => set((x) => { x.ents = v.slice(0, 20); }))));
        break;
      case 'heat':
        f.push(field(t('fe.do'), chips([['off', t('fl.heat.off')], ['heat', t('fl.heat.heat')], ['temp', t('fe.temp')]], b.do, (v) => set((x) => { x.do = v; if (v === 'temp' && x.v == null) x.v = 21; }), 'do')));
        if (b.do === 'temp') f.push(field(t('fe.value'), number(b.v ?? 21, (v) => set((x) => { x.v = Math.round(v * 2) / 2; }), { step: 0.5, min: 5, max: 30, data: 'v' })));
        { const s = same(canSame(sel.l)); if (s) f.push(s); }
        if (!b.same) f.push(field(t('fe.devices'), picker(DOMS.heat, b.ents, false, (v) => set((x) => { x.ents = v.slice(0, 20); }))));
        break;
      case 'cover':
        f.push(field(t('fe.do'), chips([['open', t('fl.cover.open')], ['close', t('fl.cover.close')], ['pos', t('fe.position')]], b.do, (v) => set((x) => { x.do = v; if (v === 'pos' && x.v == null) x.v = 50; }), 'do')));
        if (b.do === 'pos') f.push(field(t('fe.value'), number(b.v ?? 50, (v) => set((x) => { x.v = Math.max(0, Math.min(100, Math.round(v))); }), { min: 0, max: 100, data: 'v' })));
        { const s = same(canSame(sel.l)); if (s) f.push(s); }
        if (!b.same) f.push(field(t('fe.devices'), picker(DOMS.cover, b.ents, false, (v) => set((x) => { x.ents = v.slice(0, 20); }))));
        break;
      case 'run': f.push(field(t('fe.device'), picker(DOMS.run, b.ent ? [b.ent] : [], true, (v) => set((x) => { x.ent = v[0]; })))); break;
      case 'notify': {
        const ta = make('textarea', 'feText'); ta.value = b.text; ta.maxLength = 200; ta.rows = 3; ta.dataset.field = 'text';
        if (b.card) ta.placeholder = t('fe.cardNoText');           // with a picture card the text may stay empty (5.34.1)
        ta.addEventListener('change', () => set((x) => { x.text = ta.value; }));
        f.push(field(t('fe.text'), ta), make('p', 'tpSub', t('fe.textHelp')));
        const cards = ctx.cards?.() || [];                          // 🖼 as a picture card through the own bot (5.33.0, piccardsui.js)
        if (cards.length || b.card) {
          const s = make('select'); s.dataset.field = 'card';
          s.add(new Option(t('fe.cardNone'), ''));
          cards.forEach((c) => s.add(new Option(`🖼 ${c.name}`, c.id)));
          if (b.card && !cards.some((c) => c.id === b.card)) s.add(new Option(b.card, b.card));
          s.value = b.card || '';
          s.addEventListener('change', () => set((x) => { if (s.value) x.card = s.value; else delete x.card; }));
          f.push(field(`🖼 ${t('fe.card')}`, s), make('p', 'tpSub', t('fe.cardHelp')));
        }
        break;
      }
      case 'restore': {
        f.push(make('p', 'tpSub', t('fe.restoreHelp')));
        const s = same(canSame(sel.l)); if (s) f.push(s);
        if (!b.same) f.push(field(t('fe.devicesOpt'), picker(DOMS.restore, b.ents, false, (v) => set((x) => { x.ents = v.slice(0, 20); }))));
        break;
      }
      default: break;
    }
    box.append(...f);
    if (!blockReady(b)) box.append(make('p', 'feMissing', `⚠ ${t('fe.missing')}`));
    if (sel.i === 0 && b.k !== 'button' && ctx.days) box.append(splitBox(sel.l));
    const tools = make('div', 'feTools');
    if (sel.i > 0) tools.append(btn('bdBtn', '◀', () => move(-1), t('fe.earlier')), btn('bdBtn', '▶', () => move(1), t('fe.later')));
    const del = btn('bdBtn', `🗑 ${sel.i === 0 ? t('fe.removeLane') : t('fe.remove')}`, remove); del.dataset.act = 'removeBlock';
    tools.append(del);
    box.append(tools);
    return box;
  }

  /* ---- the canvas ---- */
  const W = 172, H = 80, GX = 34, GY = 16, PAD = 16;
  function canvas() {
    const box = make('div', 'feCanvas');
    const stat = (l) => (draft.id ? ctx.rules.lane(`${draft.id}/${l.id}`) : null) || {};
    let y = PAD;
    const svgParts = [];
    draft.lanes.forEach((lane, li) => {
      const L = laneLayout(lane, { W, H, gx: GX, gy: GY }), s = stat(lane);
      const label = make('div', 'feLane', `${t('fe.lane', { n: li + 1 })}${lane.blocks[0] ? ` · ${blockWords(lane.blocks[0], wctx()).text}` : ''}`);
      label.style.top = `${y}px`;
      box.append(label);
      const y0 = y + 26;
      lane.blocks.forEach((b, i) => {
        const [x, by] = L.pos[i], g = groupOf(b.k), w = blockWords(b, wctx());
        const el = make('div', `feBlk ${g}${sel && sel.l === li && sel.i === i ? ' sel' : ''}${blockReady(b) ? '' : ' bad'}${s.wait === i && s.running ? ' waiting' : ''}`);
        el.style.left = `${PAD + x}px`; el.style.top = `${y0 + by}px`; el.dataset.block = `${li}:${i}`;
        el.append(make('div', 'h', t(`fe.group.${g}`)));
        const body = make('div', 'b'); body.append(make('span', '', `${w.icon} ${w.text}`));
        if (w.sub) body.append(make('small', '', w.sub));
        el.append(body);
        if (i > 0) el.append(make('span', 'p l'));
        el.append(make('span', 'p r'));
        const passed = s.passed?.[String(i)];
        if (s.running && s.wait === i && s.until) el.append(make('span', 'feLive wt', `⏳ ${t('fe.left', { d: duration(Math.max(1, s.until - now()), t) })}`));
        else if (passed && (s.end || s.running) && now() - passed < 86400) { const d = new Date(passed * 1000); el.append(make('span', 'feLive ok', `✓ ${hhmm(d.getHours() * 60 + d.getMinutes())}`)); }
        else if (s.stop === i && s.end && now() - s.end < 86400) el.append(make('span', 'feLive no', '✕'));
        el.addEventListener('click', () => { sel = { l: li, i }; search = ''; draw(); });
        box.append(el);
      });
      L.edges.forEach(([a, c]) => {
        const [ax, ay] = L.pos[a], [cx, cy] = L.pos[c];
        const x1 = PAD + ax + W, y1 = y0 + ay + H / 2, x2 = PAD + cx, y2 = y0 + cy + H / 2, dx = Math.max(24, (x2 - x1) / 2);
        svgParts.push(`<path d="M${x1} ${y1} C${x1 + dx} ${y1} ${x2 - dx} ${y2} ${x2} ${y2}" stroke="${GROUP_COLOR[groupOf(lane.blocks[a].k)]}" stroke-width="3" fill="none"/>`);
      });
      if (lane.blocks.length < MAX_BLOCKS) {
        const plus = btn('fePlus', `＋ ${t('fe.addHere')}`, () => { sel = { l: li, i: lane.blocks.length - 1 }; flash = t('fe.pickLeft'); draw(); });
        plus.style.left = `${PAD + L.w + GX}px`; plus.style.top = `${y0 + (H - 54) / 2}px`; plus.dataset.act = 'addHere';
        box.append(plus);
      }
      y = y0 + L.h + 34;
    });
    if (draft.lanes.length < MAX_LANES) {
      const nl = btn('fePlus lane', `＋ ${t('fe.newLane')}`, () => { flash = t('fe.newLaneHelp'); sel = null; draw(); });
      nl.style.left = `${PAD}px`; nl.style.top = `${y}px`; nl.dataset.act = 'newLane';
      box.append(nl);
      y += 70;
    }
    const wmax = Math.max(600, ...draft.lanes.map((l) => laneLayout(l, { W, H, gx: GX, gy: GY }).w + W + GX * 2 + PAD * 2));
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class', 'feWires'); svg.setAttribute('width', wmax); svg.setAttribute('height', y + PAD);
    svg.innerHTML = svgParts.join('');
    const inner = make('div', 'feInner'); inner.style.width = `${wmax}px`; inner.style.height = `${y + PAD}px`;
    inner.append(svg, ...box.childNodes);
    box.replaceChildren(inner);
    return box;
  }

  function palette() {
    const box = make('div', 'fePal');
    PALETTE.forEach(([g, items]) => {
      const h = make('div', 'g', t(`fe.pal.${g}`)); h.style.setProperty('--c', GROUP_COLOR[g]);
      box.append(h);
      items.forEach(([k, extra, icon, label]) => {
        const b = btn('it', `${icon} ${t(label)}`, () => add(k, extra)); b.style.setProperty('--c', GROUP_COLOR[g]); b.dataset.add = `${k}${extra?.to ? `:${extra.to}` : ''}`;
        box.append(b);
      });
    });
    return box;
  }

  function draw() {
    if (!dlg?.open || !draft) return;
    const focus = document.activeElement, keep = focus && dlg.contains(focus) && focus.matches('input[type=search]') ? { field: focus.dataset.field, pos: focus.selectionStart } : null;
    const top = make('div', 'feTop');
    const back = btn('bdBtn', `‹ ${t('fe.back')}`, close); back.dataset.act = 'feBack';
    const name = make('input', 'feName'); name.value = draft.name; name.maxLength = 60; name.dataset.field = 'name';
    name.addEventListener('change', () => change(() => { draft.name = name.value.trim() || t('fl.newName'); }));
    const onLab = make('label', 'feOn'); const sw = make('span', 'sw'); const cb = make('input'); cb.type = 'checkbox'; cb.checked = draft.on; cb.dataset.field = 'on';
    cb.addEventListener('change', () => change(() => { draft.on = cb.checked; })); sw.append(cb, make('span')); onLab.append(sw, make('span', '', draft.on ? t('fe.on') : t('fe.off')));
    top.append(back, name, onLab);
    if (ctx.rules.get()?.ha) {                           // where it runs: Home Assistant (an automation there) or the add-on
      const where = make('div', 'feWhere'); where.dataset.field = 'where'; where.title = t('fe.ha.whereHelp');
      [[true, `🏠 ${t('fe.ha.where.ha')}`], [false, `⚙️ ${t('fe.ha.where.addon')}`]].forEach(([v, text]) => {
        const b = btn(`tpChip${!!draft.ha === v ? ' on' : ''}`, text, () => change(() => { draft.ha = v; sync = null; })); b.dataset.value = String(v);
        where.append(b);
      });
      top.append(where);
    }
    const right = make('div', 'feTopR');
    if (flash) right.append(make('span', 'feFlash', flash));
    const tryIt = btn('bdBtn', `▶ ${t('fe.try')}`, tryNow, t('fe.tryHelp')); tryIt.dataset.act = 'feTry'; tryIt.disabled = !flowReady(draft);
    const save = btn('bdBtn primary', `✓ ${t('fe.save')}`, () => store()); save.dataset.act = 'feSave'; save.disabled = !flowReady(draft) || !dirty;
    if (saved()) { const del = btn('bdBtn', `🗑 ${t('fe.delete')}`, drop); del.dataset.act = 'feDelete'; right.append(del); }
    right.append(tryIt, save);
    top.append(right);
    const body = make('div', 'feBody');
    body.append(palette(), canvas(), panel());
    const line = syncLine();
    const words = make('div', 'feWords');
    words.append(make('small', '', t('fe.words')));
    draft.lanes.forEach((l) => words.append(make('p', '', laneWords(l, wctx()))));
    if (!draft.lanes.length) words.append(make('p', 'tpSub', t('fe.empty')));
    if (draft.ha) words.append(make('p', 'feHaNote', `🏠 ${t('fe.ha.note')}`));
    const scrolled = keepScroll();
    dlg.replaceChildren(...[top, line, body, words].filter(Boolean));
    scrolled();
    if (keep) { const i = dlg.querySelector(`input[type=search][data-field="${keep.field}"]`); if (i) { i.focus(); try { i.setSelectionRange(keep.pos, keep.pos); } catch { /* not every input */ } } }
    drawnSig = sig();
  }
  /** draw() makes everything anew (after every change and every 20 s): the blocks on the left, the lanes and the settings on the right
   *  stay where they were scrolled to (scrollkeep.js, #842). The settings and a device list only while the same block is chosen:
   *  another block starts at the top of its settings. A device just ticked moves to the top of its list (the chosen ones first): the
   *  list then shows it (the video „flow“ ticked „Rollladen Wohnzimmer“ far down and it was gone from view) */
  let scrollSel = '', picked = null;                  // picked: the device just ticked or unticked, kept in view in its list
  function keepScroll() {
    const same = JSON.stringify(sel) === scrollSel;
    const back = keepScrollOf(dlg, ['.fePal', '.feCanvas', '.feBody', ...(same ? ['.feProps', '.fePickList'] : [])]);
    return () => {
      back(); scrollSel = JSON.stringify(sel);
      if (picked) { const row = dlg.querySelector(`.fePickRow[data-entity="${CSS.escape(picked)}"]`); showInList(row?.closest('.fePickList'), row); picked = null; }
    };
  }
  const sig = () => JSON.stringify([draft?.id ? (draft.lanes || []).map((l) => ctx.rules.lane(`${draft.id}/${l.id}`)) : null, Math.floor(Date.now() / 20000)]);

  /** the line under the top bar: what became of it in Home Assistant, with "In Home Assistant öffnen" or, when it was changed there,
   *  "Überschreiben" */
  function syncLine() {
    const savedHa = saved()?.ha && draft.ha;
    if (!sync && !savedHa) return null;
    const box = make('div', `feSync ${sync?.kind || 'ok'}`); box.dataset.sync = sync?.kind || 'ok';
    box.append(make('span', '', sync ? sync.text : `🏠 ${t('fe.ha.lives')}`));
    if (sync?.kind === 'ask') {
      const over = btn('bdBtn primary', t('fe.ha.overwrite'), () => store(true)); over.dataset.act = 'feOverwrite';
      const keep = btn('bdBtn', t('fe.ha.keep'), () => { sync = null; draw(); }); keep.dataset.act = 'feKeep';
      box.append(over, keep);
    } else if (savedHa && draft.lanes[0]) {
      const a = make('a', 'feHaLink', `↗ ${t('fe.ha.open')}`);
      const base = ctx.rules.get()?.haLink || '';
      a.href = haEditUrl(base, autoId(draft.id, draft.lanes[0].id)); a.target = base ? '_blank' : '_top'; a.rel = 'noopener';
      box.append(a);
    }
    return box;
  }

  async function store(force = false) {
    if (!flowReady(draft)) return false;
    const list = (ctx.rules.get()?.flows || []).filter((f) => f.id !== draft.id);
    const res = await ctx.rules.save({ flows: [...list, draft], ...(force ? { force: [draft.id] } : {}) });
    const ok = !!res;
    sync = ok && draft.ha ? syncWords(res.haSync?.[draft.id], t) : null;
    flash = ok ? `✓ ${t('fe.saved')}` : t('fe.notSaved');
    if (ok) dirty = false;
    draw();
    setTimeout(() => { flash = ''; draw(); }, 2500);
    return ok && (!sync || ['ok', 'warn'].includes(sync.kind));
  }
  async function tryNow() {
    if (dirty && !(await store())) return;
    const lane = draft.lanes[sel?.l ?? 0] || draft.lanes[0];
    const ok = await ctx.rules.run(draft.id, lane.id, true);
    flash = ok ? `✓ ${t('fe.tried')}` : t('fe.notTried');
    draw();
    setTimeout(() => { flash = ''; draw(); }, 2500);
  }
  async function drop() {
    if (!window.confirm(t('fe.deleteAsk', { name: draft.name }))) return;
    const ok = await ctx.rules.save({ flows: (ctx.rules.get()?.flows || []).filter((f) => f.id !== draft.id) });
    if (ok) { dirty = false; close(); }
  }
  function close() {
    if (dirty && !window.confirm(t('fe.leaveAsk'))) return;
    dirty = false;
    dlg?.close();
  }

  /** the editor for a routine: one of the list, a new one from a template ({ id: null, name, lanes }), or null: an empty new one */
  function open(flow) {
    if (!ctx.canEdit()) return;
    if (!dlg) {
      dlg = make('dialog', 'feDlg');
      dlg.addEventListener('cancel', (e) => { e.preventDefault(); close(); });
      dlg.addEventListener('close', () => { clearInterval(timer); draft = null; });
      document.body.append(dlg);
    }
    const base = flow ? JSON.parse(JSON.stringify(flow)) : { id: null, name: t('fl.newName'), on: true, lanes: [] };
    const ha = ctx.rules.get()?.ha === true;               // a new one becomes an automation of Home Assistant (the owner's choice)
    draft = { ...base, id: base.id || newId(), on: base.on !== false, ha: ha && (base.id ? base.ha === true : base.ha !== false) };
    dirty = !flow?.id; sel = draft.lanes.length ? { l: 0, i: 0 } : null; flash = ''; search = ''; sync = null; splitIds = [];
    if (!dlg.open) dlg.showModal();
    dlg.replaceChildren();                            // another routine starts at the top, not where the last one was scrolled to
    draw();
    clearInterval(timer);
    timer = setInterval(() => {                      // the ticks of what ran: drawn again, not while a field is being typed in
      const typing = dlg.contains(document.activeElement) && document.activeElement.matches('input:not([type=checkbox]):not([type=radio]), textarea');
      if (dlg.open && sig() !== drawnSig && !typing) draw();
    }, 1000);
  }
  return { open, isOpen: () => !!dlg?.open, close: () => { dirty = false; dlg?.close(); } };
}
