/* The fields of a radar presence sensor (radar.js) in the properties panel: the X / Y entities of its targets (the first X fills in the rest by
 * name), what it sees and which side is which. ui: { t, field, inp, lenInput, pickerField, picker(list, room, current, onChange), mark, pickFrom,
 * entities, room, snapshot(), changed(), render() } */
import { MAX_TARGETS, RADAR, isLength, setTarget } from './radar.js';

let moreOpen = false;                                                      // stays as it was when the panel is drawn again

export function radarFields(ui, body, it) {
  const { t } = ui, sensors = ui.entities.filter((e) => e.domain === 'sensor'), lengths = sensors.filter((e) => isLength(e.unit));
  const list = ui.pickFrom(lengths.length ? lengths : sensors), has = (id) => ui.entities.some((e) => e.entity_id === id);
  const more = document.createElement('details'), sm = document.createElement('summary');   // targets 2 and 3: found by name, rarely touched
  more.className = 'radarMore'; more.id = 'radarMore'; more.open = moreOpen; sm.textContent = t('radar.more'); more.append(sm);
  sm.addEventListener('click', () => { moreOpen = !more.open; });
  const n = it.targets?.length ? MAX_TARGETS : 1;
  for (let i = 0; i < n; i++) ['x', 'y'].forEach((k) => {
    const f = ui.pickerField(t(`radar.${k}`, { n: i + 1 }), ui.picker(list, ui.room, it.targets?.[i]?.[k] || '', (v) => {
      ui.snapshot();
      it.targets = setTarget(it.targets, i, k, v, has);
      if (!it.targets.length) delete it.targets;
      ui.changed(); ui.render();
    }));
    f.id = `radar${k.toUpperCase()}${i + 1}`;
    (i ? more : body).append(f);
  });
  if (n > 1) body.append(more);
  ui.mark(body, 'special');
  body.append(ui.field(t('cam.fov'), ui.inp('number', it.fov ?? RADAR.fov, (v) => { it.fov = Math.max(0, Math.min(180, +v || 0)); }, { step: 5, min: 0, max: 180 })));
  body.append(ui.field(t('cam.range'), ui.lenInput(() => it.range ?? RADAR.range, (v) => (it.range = Math.max(0.5, v)), { min: 0.5, step: 0.5 })));
  const cb = document.createElement('input'); cb.type = 'checkbox'; cb.checked = !!it.radarSwap; cb.id = 'radarSwap';
  cb.addEventListener('change', () => { ui.snapshot(); if (cb.checked) it.radarSwap = true; else delete it.radarSwap; ui.changed(); });
  const lb = document.createElement('label'); lb.className = 'chk'; lb.append(cb, document.createTextNode(` ${t('radar.swap')}`));
  const p = document.createElement('p'); p.className = 'sub'; p.id = 'radarHint'; p.textContent = t('radar.hint');
  body.append(lb, p);
}
