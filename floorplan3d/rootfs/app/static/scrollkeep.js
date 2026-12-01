/* Scroll positions kept while a window draws itself anew (5.41.2, #842). The routine editor (flowedit.js) and the scene editor
 * (sceneedit.js) build their whole content again after every change (and the routine editor every 20 s): every list jumped back to
 * the top, a device ticked far down in a long list was gone from view, and the English video „flow“ clicked the wrong block.
 *
 *   const back = keepScroll(dlg, ['.fePal', '.feCanvas']);   // before replaceChildren
 *   dlg.replaceChildren(...);
 *   back();                                                 // the new lists where the old ones were
 *
 * The n-th element of a selector gets the place of the n-th one before (two device lists: each its own). */
export function keepScroll(root, selectors) {
  const was = selectors.map((s) => [...root.querySelectorAll(s)].map((e) => [e.scrollTop, e.scrollLeft]));
  return () => selectors.forEach((s, i) => root.querySelectorAll(s).forEach((e, j) => {
    const p = was[i][j];
    if (p && (p[0] || p[1])) { e.scrollTop = p[0]; e.scrollLeft = p[1]; }
  }));
}
