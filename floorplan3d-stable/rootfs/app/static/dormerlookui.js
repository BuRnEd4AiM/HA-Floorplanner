/* The dormers on their own (#823, rhiermei: „das Hauptdach mit roten Ziegeln, die Gauben komplett mit Blech verkleidet“): the fields in
 * „Farbe & Deckung“ of the roof for all dormers (their roofs' own colour and cover, their cheeks and front like the facade or sheet metal)
 * and the same in the card of one dormer („Auf dem Dach“). The rules are in rooflook.js (tested); floorpanel.js puts the fields in, the
 * new roof editor (roofeditui.js) shows them as it shows the other classic fields. */
import { ROOF_COLORS, COVER_KEYS, dormerHex, dormerRoof, cheekDefault, setDormerOwn, setDormerLook, setCheeks } from './rooflook.js';
import { colorFields } from './colorrow.js';

/** the colours offered for sheet metal: zinc grey first */
const METAL_COLORS = ['zinc', 'silver', 'anthracite', 'darkgrey', 'slate', 'black', 'copper', 'brown', 'red']
  .map((k) => ROOF_COLORS.find(([key]) => key === k)).filter(Boolean);

/** ctx: { t, field, select (snapshot, set, build again), snapshot, redo } */
export function initDormerLookUi(ctx) {
  const { t, field, select } = ctx;
  const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
  const coverOpts = () => [['', t('roof.cover.none')], ...COVER_KEYS.map((k) => [k, t(`roof.cover.${k}`)])];
  const edit = (fn) => { ctx.snapshot(); fn(); ctx.redo(); };
  /** a tick (label.chk), id or class */
  function tick(text, on, set, { id, cls } = {}) {
    const c = el('input'); c.type = 'checkbox'; c.checked = on;
    if (id) c.id = id;
    if (cls) c.className = cls;
    c.addEventListener('change', () => edit(() => set(c.checked)));
    const row = el('label', 'chk'); row.append(c, ` ${text}`);
    return row;
  }
  /** the colour and the cover of the dormers' own look: d null: all dormers of r, else dormer d */
  function lookFields(r, d, id) {
    const L = dormerRoof(r, d), own = d ? d.look : r.dormerLook;
    const out = colorFields({ id, label: t(d ? 'dormer.color' : 'roof.dormerColor'), value: own?.color, def: dormerHex(r), list: ROOF_COLORS,
      name: (k) => t(`look.roof.${k}`), reset: t('look.reset'), on: (hex) => edit(() => setDormerLook(r, d, { color: hex })) });
    const cs = select(coverOpts(), L.cover || '', (v) => setDormerLook(r, d, { cover: v }));
    if (d) cs.className = 'dormerOwnCover'; else cs.id = 'dormerCover';
    out.push(field(t(d ? 'dormer.cover' : 'roof.dormerCover'), cs));
    return out;
  }
  /** the colour of sheet metal on the cheeks */
  const metalColor = (r, d, id) => colorFields({ id, label: t('roof.cheekColor'), value: d ? d.cheekColor : r.dormerCheekColor, def: cheekDefault(r, d),
    list: METAL_COLORS, name: (k) => t(`look.roof.${k}`), reset: t('look.reset'), on: (hex) => edit(() => setCheeks(r, d, { color: hex })) });

  /** for all dormers of roof r: under the roof's colour and cover (group look) */
  function allFields(box, r) {
    const head = el('h5', 'dormerLookHead', t('roof.dormerLook')); head.id = 'dormerLookHead';
    box.append(head);
    box.append(tick(t('roof.dormerOwn'), !!r.dormerLook, (on) => setDormerOwn(r, null, on), { id: 'dormerLookOwn' }));
    if (r.dormerLook) box.append(...lookFields(r, null, 'dormerLook'));
    const metal = r.dormerCheeks === 'metal';
    const cs = select([['facade', t('roof.cheeks.facade')], ['metal', t('roof.cheeks.metal')]], metal ? 'metal' : 'facade', (v) => setCheeks(r, null, { cheeks: v }));
    cs.id = 'dormerCheeks';
    box.append(field(t('roof.cheeks'), cs));
    if (metal) box.append(...metalColor(r, null, 'dormerCheek'));
    const help = el('p', 'sub', t('roof.dormerHelp')); help.id = 'dormerLookHelp';
    box.append(help);
  }
  /** in the card of dormer d (the i-th of roof r) */
  function oneFields(card, r, d, i) {
    card.append(tick(t('dormer.own'), !!d.look, (on) => setDormerOwn(r, d, on), { cls: 'dormerOwn' }));
    if (d.look) card.append(...lookFields(r, d, `dormerLook${i}`));
    const all = t(r.dormerCheeks === 'metal' ? 'roof.cheeks.metal' : 'roof.cheeks.facade');
    const cs = select([['', t('dormer.cheeks.all', { x: all })], ['facade', t('roof.cheeks.facade')], ['metal', t('roof.cheeks.metal')]], d.cheeks || '',
      (v) => setCheeks(r, d, { cheeks: v || null }));
    cs.className = 'dormerCheeksSel';
    card.append(field(t('dormer.cheeks'), cs));
    if (d.cheeks === 'metal') card.append(...metalColor(r, d, `dormerCheek${i}`));
  }
  return { allFields, oneFields };
}
