// Unit tests for icons.js and iconset.js (icons instead of emojis, phase 1 and 2; run like offline.test.mjs, see there)
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

const dir = process.env.STATIC_DIR || '/tmp/static';
const I = await import(`${dir}/icons.js`);
const { TABS } = await import(`${dir}/tabs.js`);
const { TAB_ICON } = await import(`${dir}/roomcard.js`);
const { roomIcon } = await import(`${dir}/roomgroups.js`);
const { statusChips } = await import(`${dir}/appshell.js`);

test('every icon is one MDI path, every emoji points to an icon that is there', () => {
  Object.entries(I.ICONS).forEach(([k, d]) => assert.match(d, /^M[\d.,\sMLHVCSQTAZmlhvcsqtaz-]+$/, `path of ${k}`));
  Object.entries(I.EMOJI).forEach(([e, k]) => assert.ok(I.ICONS[k], `icon for ${e}`));
  assert.ok(Object.keys(I.ICONS).every((k) => Object.values(I.EMOJI).includes(k) || I.NAMED.includes(k)), 'no icon without an emoji (or a use by name)');
  I.NAMED.forEach((k) => assert.ok(I.ICONS[k], `named icon ${k}`));
  Object.keys(I.EMOJI).forEach((e) => assert.ok(!/[\s\uFE0F]/.test(e), `the emoji ${e} without spaces and U+FE0F`));
});

test('iconName: an emoji with or without U+FE0F, an icon name, else null', () => {
  assert.equal(I.iconName('🌡️'), 'thermometer');
  assert.equal(I.iconName('🌡'), 'thermometer');
  assert.equal(I.iconName(' ⚙ '), 'cog');
  assert.equal(I.iconName('cog'), 'cog');
  assert.equal(I.iconName('🦄'), null);
  assert.equal(I.iconName(''), null);
  assert.equal(I.iconName(undefined), null);
});

test('icon: an SVG in the text colour, hidden from screen readers; with a title read out', () => {
  const s = I.icon('🏠');
  assert.match(s, /^<svg class="ico" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M[^"]+"\/><\/svg>$/);
  const named = I.icon('cog', { size: 20, title: 'Settings & "more"' });
  assert.match(named, /width="20" height="20" role="img" aria-label="Settings &amp; &quot;more&quot;"/);
  assert.match(named, /<title>Settings &amp; &quot;more&quot;<\/title>/);
  assert.equal(I.icon('🦄'), '');
});

test('the tabs, the room card, the room symbols and the chips on Start all have an icon', () => {
  TABS.forEach(([key, e]) => assert.ok(I.iconName(e), `tab ${key}`));
  Object.entries(TAB_ICON).forEach(([key, e]) => assert.ok(I.iconName(e), `room card tab ${key}`));
  ['Wohnzimmer', 'Schlafzimmer', 'Küche', 'Bad', 'Büro', 'Kinderzimmer', 'Flur', 'Garage', 'Keller', 'Esszimmer', 'Garten', 'Gäste', 'Fitness']
    .forEach((n) => assert.ok(I.iconName(roomIcon(n)), `room ${n}`));
  const all = { lightsOn: 1, alarm: 'armed', open: 1, offline: 1, low: 1, check: 1, cams: 1, temp: 20 };
  statusChips(all, (k) => k).forEach((c) => assert.ok(I.iconName(c.icon), `chip ${c.key}`));
});

test('every data-ico of index.html names an icon, the buttons keep their emoji as text (right before the scripts have loaded)', () => {
  const html = readFileSync(`${dir}/index.html`, 'utf8');
  const tags = [...html.matchAll(/data-ico="([^"]+)">([^<]*)</g)];
  assert.ok(tags.length >= 30);
  tags.forEach(([, n, text]) => {
    assert.ok(I.ICONS[n], `icon ${n}`);
    if (I.NAMED.includes(n)) assert.ok(I.iconName(text), `the emoji ${text} has an icon`);   // 📱 is the phone, the group Wandtablet its tablet
    else assert.equal(I.iconName(text), n, `the emoji ${text} goes with ${n}`);
  });
  ['undoBtn', 'redoBtn', 'settingsBtn', 'toolsEditBtn', 'findBtn'].forEach((id) => {
    assert.match(html, new RegExp(`id="${id}"[^>]*data-ico="[a-z-]+">[^<]+</button>`), id);
  });
  assert.match(html, /<select id="setSymbols"><option value="emoji"[^>]*><\/option><option value="icons"/, 'the setting, emojis first');
});

test('the mode: emojis by default, icons when switched on and back (without a page: only the state)', () => {
  assert.equal(I.iconMode(), false);
  I.setIconMode(true, null);
  assert.equal(I.iconMode(), true);
  I.setIconMode(false, null);
  assert.equal(I.iconMode(), false);
});

test('phase 2: every emoji of the add-on has an icon or stays an emoji on purpose (a new one needs a line in tools/make_iconset.mjs)', () => {
  const rx = /\p{Extended_Pictographic}\uFE0F?(?:\u200D\p{Extended_Pictographic}\uFE0F?)*/gu;
  const files = readdirSync(dir).filter((f) => f.endsWith('.js') && !['icons.js', 'iconset.js'].includes(f)).concat(['index.html']);
  const missing = new Set();
  files.forEach((f) => { for (const m of readFileSync(`${dir}/${f}`, 'utf8').matchAll(rx)) { const e = m[0].replace(/\uFE0F/g, ''); if (!I.iconName(e) && !I.KEEP.includes(e)) missing.add(`${e} (${f})`); } });
  assert.deepEqual([...missing], []);
  I.KEEP.forEach((e) => assert.equal(I.EMOJI[e], undefined, `${e} is kept, it has no icon`));
});

test('splitEmoji: the pieces of a text, an emoji with an icon as { emoji, name }, others stay in the text', () => {
  assert.equal(I.splitEmoji('Wohnzimmer 21,4°'), null);
  assert.equal(I.splitEmoji(''), null);
  assert.equal(I.splitEmoji(undefined), null);
  assert.equal(I.splitEmoji('🦄 nur ein Einhorn'), null);                       // no icon: nothing to do
  assert.equal(I.splitEmoji('⬜ Platten'), null);                               // kept on purpose
  assert.deepEqual(I.splitEmoji('💡 11 an'), [{ emoji: '💡', name: 'lightbulb' }, ' 11 an']);
  assert.deepEqual(I.splitEmoji('📋 Geräte · 🪫 2'), [{ emoji: '📋', name: 'clipboard-text-outline' }, ' Geräte · ', { emoji: '🪫', name: 'battery-low' }, ' 2']);
  assert.deepEqual(I.splitEmoji('🌡️ Klima'), [{ emoji: '🌡️', name: 'thermometer' }, ' Klima']);       // U+FE0F kept for the way back
  assert.deepEqual(I.splitEmoji('Familie 👨‍👩‍👧'), ['Familie ', { emoji: '👨‍👩‍👧', name: 'account-group' }]);   // one sequence, one icon
  assert.deepEqual(I.splitEmoji('🦄💡'), ['🦄', { emoji: '💡', name: 'lightbulb' }]);
});

test('one emoji, one meaning: the washing machine and CO₂, the phone and the wall tablet', () => {
  assert.equal(I.iconName('🫧'), 'washing-machine');
  assert.ok(I.ICONS['molecule-co2'] && I.NAMED.includes('molecule-co2'));
  assert.equal(I.iconName('📱'), 'cellphone');
  assert.equal(I.iconName('🔋'), 'battery');
  assert.equal(I.iconName('🪫'), 'battery-low');
});
