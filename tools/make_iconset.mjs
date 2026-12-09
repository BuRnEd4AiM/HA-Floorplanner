#!/usr/bin/env node
/* Makes floorplan3d/rootfs/app/static/iconset.js: the Material Design Icons for ⚙ → Allgemein → „Symbole: Icons“ (icons.js), the same set
 * Home Assistant uses (mdi:…, Pictogrammers, Apache-2.0, NOTICE.md). Only the icons in MAP and NAMED below, their paths copied from @mdi/js
 * 7.4.47: no CDN, no build step in the add-on. Change the table here, never iconset.js by hand:
 *     npm install --prefix /tmp/mdi @mdi/js@7.4.47
 *     node tools/make_iconset.mjs /tmp/mdi
 * Phase 1 (5.42.0, #865 by SunFloat): the fixed controls. Phase 2 (5.43.0): every emoji of the page, swapped while drawing (icons.js).
 * A new emoji in the add-on needs a line in MAP or KEEP (tests/icons.test.mjs). */
import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

/** emoji (without U+FE0F) -> MDI name */
export const MAP = {
  '⚙': 'cog', '🌡': 'thermometer', '⚡': 'flash', '🏠': 'home', '💡': 'lightbulb', '▶': 'play', '⚠': 'alert', '🎤': 'microphone',
  '☀': 'weather-sunny', '🔒': 'lock', '🪟': 'window-closed-variant', '⏸': 'pause', '📋': 'clipboard-text-outline', '📅': 'calendar',
  '🛡': 'shield-home', '📱': 'cellphone', '🔥': 'fire', '🔕': 'bell-off', '🗑': 'delete', '🔔': 'bell', '🖼': 'image', '🚪': 'door',
  '🩺': 'stethoscope', '🚗': 'car', '👥': 'account-multiple', '🔎': 'magnify', '🎬': 'movie-open', '💧': 'water', '🔗': 'link-variant',
  '✨': 'creation', '🌙': 'weather-night', '🔌': 'power-plug', '📷': 'cctv', '📡': 'access-point', '🎨': 'palette', '🚨': 'alarm-light',
  '🎚': 'tune-vertical', '🌱': 'sprout', '✏': 'pencil', '👁': 'eye', '↕': 'arrow-up-down', '⛰': 'terrain', '🔓': 'lock-open-variant',
  '✅': 'check-circle', '🧭': 'compass', '🎵': 'music', '🧺': 'basket', '🏘': 'home-group', '✋': 'hand-back-right',
  '📜': 'script-text-outline', '🔋': 'battery', '📺': 'television', '🚀': 'rocket-launch', '🔍': 'magnify', '📌': 'pin', '👤': 'account',
  '⏳': 'timer-sand', '🗂': 'tab', '📸': 'camera', '🕳': 'arrow-collapse-down', '🗄': 'archive', '❄': 'snowflake',
  '⤵': 'arrow-down-right', '👨‍👩‍👧': 'account-group', '🧽': 'broom', '🤖': 'robot', '⬇': 'arrow-down', '⚖': 'scale-balance', '🛋': 'sofa',
  '🛏': 'bed', '📐': 'set-square', '🎉': 'party-popper', '🏃': 'run', '↗': 'arrow-top-right', '✈': 'airplane', '⭐': 'star',
  '🍏': 'food-apple', '🪫': 'battery-low', '🌀': 'tumble-dryer', '🔘': 'gesture-tap-button', '🚶': 'walk', '🎯': 'target', '🧹': 'broom',
  '↘': 'arrow-bottom-right', '🏡': 'home-variant', '🔧': 'wrench', '📊': 'chart-bar', '🚰': 'faucet', '🚆': 'train', '📍': 'map-marker',
  'ℹ': 'information', '🌗': 'moon-last-quarter', '⏱': 'timer-outline', '📥': 'tray-arrow-down', '🧊': 'cube-outline', '♨': 'radiator',
  '🍳': 'stove', '↔': 'arrow-left-right', '🍽': 'silverware-fork-knife', '🧱': 'wall', '⌨': 'keyboard', '🗣': 'account-voice',
  '🧩': 'puzzle', '📶': 'wifi', '🕐': 'clock-outline', '↩': 'arrow-u-left-top', '💻': 'laptop', '📨': 'email-arrow-right', '⏰': 'alarm',
  '📴': 'cloud-off-outline', '🏗': 'crane', '📈': 'chart-line', '⏹': 'stop', '⏭': 'skip-next', '🔊': 'volume-high',
  '🌇': 'weather-sunset', '💤': 'sleep', '✂': 'content-cut', '📲': 'cellphone-message', '🛁': 'bathtub', '🌧': 'weather-pouring',
  '❔': 'help-circle-outline', '🚐': 'van-passenger', '🚲': 'bicycle', '❓': 'help-circle', '🫧': 'washing-machine', '💾': 'content-save',
  '🗓': 'calendar-month', '⛅': 'weather-partly-cloudy', '🧖': 'spa', '🖥': 'monitor', '🔆': 'brightness-7', '🌳': 'tree',
  '📖': 'book-open-variant', '🧒': 'human-child', '📟': 'tablet-dashboard', '🏢': 'office-building', '🎮': 'controller',
  '📝': 'note-edit-outline', '⏮': 'skip-previous', '🔈': 'volume-low', '📤': 'tray-arrow-up', '💨': 'weather-windy',
  '📄': 'file-document-outline', '➕': 'plus', '🌐': 'web', '✍': 'draw', '🍸': 'glass-cocktail', '💬': 'message-text', '🗺': 'map',
  '🕒': 'clock-time-three-outline', '📦': 'package-variant', '🏖': 'beach', '🌅': 'weather-sunset-up', '☁': 'weather-cloudy',
  '🌨': 'weather-snowy', '🎄': 'pine-tree', '🪜': 'ladder', '👪': 'human-male-female-child', '👋': 'hand-wave', '☑': 'checkbox-marked',
  '◀': 'menu-left', '🔇': 'volume-off', '⏺': 'record', '➡': 'arrow-right', '💦': 'water-outline', '⬆': 'arrow-up',
  '🕘': 'clock-time-nine-outline', '🚴': 'bike', '🍺': 'glass-mug-variant', '🌬': 'weather-windy-variant', '🪨': 'wall',
  '🌖': 'moon-waning-gibbous', '📻': 'radio', '📏': 'ruler', '🛎': 'bell-ring', '🔷': 'hexagon-multiple', '🌆': 'city',
  '🌄': 'weather-sunset-up', '🧘': 'meditation', '🤝': 'handshake', '🐶': 'dog', '🐱': 'cat', '☠': 'skull', '🔢': 'numeric', '🧳': 'bag-suitcase',
  '🚿': 'shower', '👆': 'gesture-tap', '♻': 'recycle', '💶': 'cash', '🚙': 'car-estate', '🏎': 'car-sports', '🛻': 'car-pickup',
  '🏍': 'motorbike', '🛵': 'moped', '🪚': 'hand-saw', '🖨': 'printer', '🚣': 'rowing', '🍷': 'glass-wine', '📽': 'projector',
  '🍿': 'popcorn', '🏮': 'outdoor-lamp', '🕯': 'candle', '🌑': 'moon-new', '🌒': 'moon-waxing-crescent', '🌓': 'moon-first-quarter',
  '🌔': 'moon-waxing-gibbous', '🌕': 'moon-full', '🌘': 'moon-waning-crescent', '✉': 'email', '⏯': 'play-pause',
  '🔠': 'format-letter-case', '➖': 'minus', '🔻': 'menu-down', '🕙': 'clock-time-ten-outline', '🔺': 'menu-up', '🧸': 'teddy-bear',
  '🌿': 'leaf', '🌫': 'weather-fog', '⛈': 'weather-lightning-rainy', '🌩': 'weather-lightning', '🐣': 'egg-easter', '🎁': 'gift',
  '🎆': 'firework', '🎃': 'halloween', '🎅': 'gift-outline', '🎭': 'drama-masks', '🏊': 'swim', '🌤': 'weather-partly-cloudy',
  '📚': 'bookshelf', '💼': 'briefcase', '🐔': 'food-drumstick', '↪': 'arrow-u-right-top', '👴': 'human-cane', '🧑‍💼': 'account-tie',
  '👵': 'human-cane', '🤔': 'head-question', '🌷': 'flower-tulip', '📬': 'mailbox', '🏷': 'tag-outline',
  '✎': 'pencil', '↶': 'undo', '↷': 'redo', '✕': 'close', '☰': 'menu', '＋': 'plus',
};
/** icons used by their name only (setIcon(el, emoji, name), data-ico in index.html), where the emoji means something else elsewhere */
export const NAMED = ['molecule-co2', 'tablet'];
/** emojis that stay emojis with „Icons“: colour samples and patterns of the ground, where the colour is the point */
export const KEEP = ['🔵', '⚪', '⬛', '⬜', '▫', '🗿', '🪵'];

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const dir = process.argv[2];
  if (!dir) { console.error('usage: node tools/make_iconset.mjs <folder with node_modules/@mdi/js>'); process.exit(1); }
  const js = createRequire(`${dir}/`)('@mdi/js');
  const camel = (n) => `mdi${n.split('-').map((p) => p[0].toUpperCase() + p.slice(1)).join('')}`;
  const names = [...new Set([...Object.values(MAP), ...NAMED])].sort();
  const missing = names.filter((n) => !js[camel(n)]);
  if (missing.length) { console.error('not in @mdi/js:', missing.join(' ')); process.exit(1); }
  const q = (s) => `'${s.replace(/'/g, "\\'")}'`;
  const out = `/* The icons of ⚙ → Allgemein → „Symbole: Icons“ (icons.js): Material Design Icons, the set Home Assistant uses (Pictogrammers, Apache-2.0,
 * NOTICE.md), paths from @mdi/js 7.4.47. Made by tools/make_iconset.mjs: change the table there, never this file by hand. */

/** emoji (without U+FE0F) -> icon */
export const EMOJI = {
${Object.entries(MAP).map(([e, n]) => `  ${q(e)}: ${q(n)},`).join('\n')}
};

/** icons used by their name only */
export const NAMED = [${NAMED.map(q).join(', ')}];

/** emojis that stay emojis (colour samples, patterns of the ground: the colour is the point) */
export const KEEP = [${KEEP.map(q).join(', ')}];

/** the icons by their MDI name: the d of the one path (viewBox 24) */
export const ICONS = {
${names.map((n) => `  ${q(n)}: ${q(js[camel(n)])},`).join('\n')}
};
`;
  const file = fileURLToPath(new URL('../floorplan3d/rootfs/app/static/iconset.js', import.meta.url));
  writeFileSync(file, out);
  console.log(`iconset.js: ${Object.keys(MAP).length} emojis, ${names.length} icons, ${Math.round(out.length / 1024)} KB`);
}
