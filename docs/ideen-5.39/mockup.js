/* Beispielbilder docs/ideen-5.39 (2026-11-30): die Video-Anleitung merkt, ob man beim Bearbeiten „Klassisch“ oder „✨ Neu“ benutzt,
 * und zeigt die passenden Videos. Nur fürs Foto: make_pictures.cjs spielt es in die Seite der Anleitung ein, nichts davon ist echt.
 *   __mk({ ui, app, v2, panel })   ui: 'classic' | 'v2'; app: aus der App geöffnet (sie hat die Leiste mitgeschickt);
 *                                  v2: Videos, die es schon mit „✨ Neu“ gibt; panel: Videos, die die Leiste rechts zeigen
 *   __mkPlayer(id, o)              dazu ein Video im Abspieler, mit dem Hinweis, welche Leiste es zeigt */
(() => {
  const css = `
  .segUi { display: inline-flex; align-items: center; background: rgba(255,255,255,.1); border: 1px solid rgba(255,255,255,.14); border-radius: 999px; padding: 3px; }
  .segUi .lbl { color: rgba(255,255,255,.65); font-size: 13px; font-weight: 600; padding: 0 8px 0 10px; }
  .segUi button { border: 0; background: none; color: rgba(255,255,255,.78); padding: 4px 11px; border-radius: 999px; font-size: 14px; font-weight: 600; }
  .segUi button.on { background: #fff; color: #121a2e; }
  .segUi button.on.v2 { background: linear-gradient(135deg, #c084fc, #8b5cf6); color: #fff; }
  .uiHint { margin-top: 16px; display: inline-block; color: #fff; padding: 9px 14px; border-radius: 12px; font-size: 15px;
    background: rgba(139,92,246,.25); border: 1px solid rgba(192,132,252,.55); }
  .uiHint.ask { background: rgba(255,255,255,.1); border-color: rgba(255,255,255,.25); }
  .uiTag { position: absolute; left: 8px; top: 8px; font-size: 12px; font-weight: 700; padding: 4px 8px; border-radius: 6px; color: #fff; background: rgba(8,10,16,.82); }
  .uiTag.v2 { background: linear-gradient(135deg, #c084fc, #8b5cf6); }
  .uiTag.miss { background: #f59e0b; color: #1b1300; }
  .uiNote { margin-top: 12px; padding: 10px 12px; border-radius: 10px; font-size: 14px; color: #fff; background: rgba(139,92,246,.22); border: 1px solid rgba(192,132,252,.55); }
  .uiNote.miss { background: rgba(245,158,11,.18); border-color: rgba(245,158,11,.7); }
  .uiNote u { font-weight: 700; text-decoration: none; color: #d8b4fe; margin-left: 4px; }
  .uiNote.miss u { color: #fcd34d; }`;
  let O = null;

  function tags() {
    document.querySelectorAll('.card').forEach((c) => {
      const id = c.dataset.id, th = c.querySelector('.thumb');
      if (!th || th.querySelector('.uiTag') || !O.panel.includes(id)) return;
      const tag = document.createElement('span');
      if (O.ui === 'classic') { tag.className = 'uiTag'; tag.textContent = 'Klassisch'; }
      else if (O.v2.includes(id)) { tag.className = 'uiTag v2'; tag.textContent = '✨ Neu'; th.querySelector('img').src = `de/${id}.v2.jpg`; }
      else { tag.className = 'uiTag miss'; tag.textContent = 'Klassisch · ✨ Neu kommt noch'; }
      th.append(tag);
    });
  }

  window.__mk = (o) => {
    O = o;
    const st = document.createElement('style'); st.textContent = css; document.head.append(st);
    const seg = document.createElement('div'); seg.className = 'segUi';
    seg.innerHTML = `<span class="lbl">Leiste</span><button type="button" class="${o.ui === 'classic' ? 'on' : ''}">Klassisch</button>`
      + `<button type="button" class="v2 ${o.ui === 'v2' ? 'on' : ''}">✨ Neu</button>`;
    document.querySelector('.bar .seg').before(seg);
    const hint = document.createElement('div');
    hint.className = o.app ? 'uiHint' : 'uiHint ask';
    hint.innerHTML = o.app
      ? (o.ui === 'v2' ? '✨ Du bearbeitest mit <b>„✨ Neu“</b>: die Videos zeigen dir die neue Leiste.'
        : 'Du bearbeitest mit <b>„Klassisch“</b>: die Videos zeigen dir die klassische Leiste.')
      : '👆 Welche Leiste benutzt du beim Bearbeiten? Oben <b>„Klassisch“</b> oder <b>„✨ Neu“</b> wählen: die Videos passen sich an.';
    document.querySelector('.search').after(hint);
    tags();
    new MutationObserver(tags).observe(document.querySelector('#main'), { childList: true, subtree: true });
  };

  window.__mkPlayer = (id) => {
    openClip(id, 0);  // eslint-disable-line no-undef
    const vid = document.querySelector('#vid'), has = O.v2.includes(id);
    vid.removeAttribute('src'); vid.load();
    if (O.ui === 'v2' && has) vid.poster = `de/${id}.v2.jpg`;
    const n = document.createElement('div');
    if (O.ui === 'classic') { n.className = 'uiNote'; n.innerHTML = 'Dieses Video zeigt die Leiste <b>„Klassisch“</b>, wie bei dir. <u>▶ Dasselbe mit „✨ Neu“</u>'; }
    else if (has) { n.className = 'uiNote'; n.innerHTML = '✨ Dieses Video zeigt die Leiste <b>„✨ Neu“</b>, wie bei dir. <u>▶ Dasselbe mit „Klassisch“</u>'; }
    else { n.className = 'uiNote miss'; n.innerHTML = '⚠ Dieses Video gibt es noch nicht mit „✨ Neu“: es zeigt die <b>klassische</b> Leiste. Die Einstellungen sind dieselben, nur anders geordnet.'; }
    document.querySelector('#pDesc').after(n);
  };
})();
