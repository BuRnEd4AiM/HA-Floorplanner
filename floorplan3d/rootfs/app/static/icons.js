/* Icons instead of emojis: ⚙ → Allgemein → „Symbole“ (settings.symbols: 'emoji', the default, or 'icons'). The icons are Material Design
 * Icons, the set Home Assistant uses (`mdi:…`, Pictogrammers, Apache-2.0, see NOTICE.md), as SVG paths in iconset.js (tools/make_iconset.mjs,
 * no CDN, no build step), filled with the text colour. The emojis stay in the data, in index.html and in the texts of the languages; only the
 * drawing swaps them, and back without a reload (setIconMode).
 * Phase 1 (5.42.0, #865 by SunFloat): the fixed controls (top bar, tabs, page heads, room card) by setIcon / setIconText / data-ico.
 * Phase 2 (5.43.0): every other emoji of the page with an icon, swapped in the text while icons are on (swapAll and a MutationObserver: what
 * a module draws later is swapped before it is shown). Not swapped: inputs, drop-downs (an <option> shows no SVG), the 2D plan and other SVG,
 * canvas, what is marked .noIco (the emoji pickers of the own pages) and the emojis without an icon (colour samples, unknown ones).
 * Unit test: tests/icons.test.mjs. */

import { ICONS, EMOJI, NAMED, KEEP } from './iconset.js';

export { ICONS, EMOJI, NAMED, KEEP };

/** the icon of an emoji (or of an icon name), null without one */
export function iconName(s) {
  if (typeof s !== 'string') return null;
  const k = s.trim().replace(/️/g, '');
  return ICONS[k] ? k : EMOJI[k] || null;
}

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

/** an icon as SVG text: class ico, the text colour; with a title it is read out (role img), else hidden from screen readers */
export function icon(name, { size, title } = {}) {
  const d = ICONS[iconName(name)];
  if (!d) return '';
  const a = title ? ` role="img" aria-label="${esc(title)}"` : ' aria-hidden="true"';
  const s = size ? ` width="${size}" height="${size}"` : '';
  return `<svg class="ico" viewBox="0 0 24 24"${s}${a} fill="currentColor">${title ? `<title>${esc(title)}</title>` : ''}<path d="${d}"/></svg>`;
}

let iconsOn = false;
/** icons (true) or emojis (false, the default); everything drawn with setIcon / setIconText and the buttons of index.html follow at once,
 *  also on a page that is not open */
export function setIconMode(on, root = globalThis.document) {
  iconsOn = !!on;
  if (!root) return;
  root.documentElement?.classList.toggle('icons', iconsOn);           // style.css: the symbols drawn by CSS (::before)
  decorateIcons(root);
  watch(iconsOn, root);
}
export const iconMode = () => iconsOn;

/** one element with data-ico (its emoji in data-emoji): the icon while icons are on and there is one, else the emoji */
function paint(e) {
  if (e.dataset.emoji == null) e.dataset.emoji = e.textContent;
  const svg = iconsOn ? icon(e.dataset.ico) : '';
  const node = svg ? Object.assign(document.createElement('template'), { innerHTML: svg }).content.firstChild : document.createTextNode(e.dataset.emoji);
  // only the symbol (the first child) is swapped: what was put after it stays, like the number on a tab (🧺 Haushalt, #490), which
  // went away on every saved setting (5.42.0); a second setIcon on the same element gets its new symbol too
  const first = e.firstChild;
  if (first && (first.nodeType === 3 || first.matches?.('svg.ico'))) first.replaceWith(node); else e.prepend(node);
}
/** one element with data-ico-text ('🌡️ Klima'): the icon and the rest of the text while icons are on, else the text as it is */
function paintText(e) {
  const text = e.dataset.icoText, m = /^(\S+)\s+(.*)$/su.exec(text);
  if (!iconsOn || !m || !iconName(m[1])) { e.textContent = text; return; }
  e.innerHTML = icon(m[1]);
  e.append(document.createTextNode(` ${m[2]}`));
}

/** put the symbol `s` (an emoji or an icon name) into element `el`: its icon while icons are on, else `s` itself; returns el.
 *  `name`: an icon of its own where the emoji means something else elsewhere (🫧 is the washing machine, in the room card's values CO₂) */
export function setIcon(el, s, name) {
  el.dataset.ico = (name && ICONS[name] ? name : iconName(s)) || '';
  el.dataset.emoji = s ?? '';
  paint(el);
  return el;
}

/** a text that starts with an emoji ('🌡️ Klima') into `el`: while icons are on the icon and the rest of the text, else the text as it is */
export function setIconText(el, text) {
  el.dataset.icoText = text ?? '';
  paintText(el);
  return el;
}

/** every element drawn with setIcon / setIconText and the buttons of index.html (data-ico, their emoji is their text) in the mode now */
export function decorateIcons(root = document) {
  root.querySelectorAll('[data-ico]').forEach(paint);
  root.querySelectorAll('[data-ico-text]').forEach(paintText);
}

/* ---- phase 2: every emoji in the text of the page ---- */
const EMO = /\p{Extended_Pictographic}\uFE0F?(?:\u200D\p{Extended_Pictographic}\uFE0F?)*/gu;
const HAS = /\p{Extended_Pictographic}/u;
/** where nothing is swapped: fields, drop-downs, SVG (the 2D plan, charts, the icons themselves), canvas, the places of phase 1, .noIco */
const SKIP = 'script,style,textarea,input,select,option,svg,canvas,[data-ico],[data-ico-text],[contenteditable],.noIco';

/** a text in pieces: strings and { emoji, name } for each emoji with an icon; null when it has none (pure, tested) */
export function splitEmoji(text) {
  if (typeof text !== 'string' || !HAS.test(text)) return null;
  const out = [];
  let last = 0;
  for (const m of text.matchAll(EMO)) {
    const name = iconName(m[0]);
    if (!name) continue;
    if (m.index > last) out.push(text.slice(last, m.index));
    out.push({ emoji: m[0], name });
    last = m.index + m[0].length;
  }
  if (!out.length) return null;
  if (last < text.length) out.push(text.slice(last));
  return out;
}

/** the icon of one emoji in a text, which knows its emoji again (unswap) */
function autoIcon(name, emoji) {
  const t = document.createElement('template');
  t.innerHTML = icon(name);
  const svg = t.content.firstChild;
  svg.classList.add('auto');
  svg.dataset.emoji = emoji;
  return svg;
}
function swapNode(n) {
  const p = n.parentElement;
  if (!p || p.closest(SKIP)) return;
  const parts = splitEmoji(n.data);
  if (parts) n.replaceWith(...parts.map((x) => (typeof x === 'string' ? x : autoIcon(x.name, x.emoji))));
}
/** every emoji with an icon in the texts under `root` (an element or a text) */
function swapAll(root) {
  if (root.nodeType === 3) { swapNode(root); return; }
  if (root.nodeType !== 1 || root.closest?.(SKIP)) return;
  const w = root.ownerDocument.createTreeWalker(root, 4), hits = [];       // 4: NodeFilter.SHOW_TEXT
  for (let n = w.nextNode(); n; n = w.nextNode()) if (HAS.test(n.data)) hits.push(n);
  hits.forEach(swapNode);
}
/** a field's grey hint („🔍 Suchen …“) cannot show an icon: with icons its leading emoji goes (data-ph keeps the hint for the way back) */
function swapHint(e) {
  const ph = e.getAttribute('placeholder') || '';
  const m = /^(\S+)\s+(.*)$/su.exec(ph);
  if (m && iconName(m[1])) { e.dataset.ph = ph; e.setAttribute('placeholder', m[2]); return; }
  if (e.dataset.ph != null && !e.dataset.ph.endsWith(ph)) delete e.dataset.ph;   // a new hint without an emoji (another language): keep it
}
const swapHints = (root) => root.querySelectorAll?.('[placeholder]').forEach(swapHint);
let observer = null;
/** icons on: swap the page now and whatever is drawn later (before it is shown); off: every emoji back */
function watch(on, doc) {
  const body = doc.body;
  if (!body || typeof MutationObserver === 'undefined') return;
  if (on && !observer) {
    observer = new MutationObserver((list) => list.forEach((m) => {
      if (m.type === 'characterData') swapNode(m.target);
      else if (m.type === 'attributes') swapHint(m.target);
      else m.addedNodes.forEach((a) => { swapAll(a); if (a.nodeType === 1) { if (a.hasAttribute('placeholder')) swapHint(a); swapHints(a); } });
    }));
    observer.observe(body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['placeholder'] });
    swapAll(body);
    swapHints(body);
  } else if (!on && observer) {
    observer.disconnect();
    observer = null;
    body.querySelectorAll('svg.ico.auto').forEach((s) => s.replaceWith(s.dataset.emoji));
    body.querySelectorAll('[data-ph]').forEach((e) => { e.setAttribute('placeholder', e.dataset.ph); delete e.dataset.ph; });
  }
}
