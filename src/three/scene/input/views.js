/* Готовые ракурсы */
import { $ } from '../../../base/lib/dom.js';
import { to } from './camera.js';
import { VIEWS } from '../config.js';
import { sync } from '../parts/doors.js';
import { draw } from '../render/loop.js';
import { apply } from './select.js';
import { C, open } from '../render/stage.js';
import { state } from '../state.js';
import { walkOff } from '../tools/walk.js';

export function go(v, now) {
  walkOff();
  state.view = v;
  state.spin = 0;
  state.showFurn = !!v[4];
  $('bFurn').setAttribute('aria-pressed', state.showFurn);
  apply();
  const a = C.aspect,
    k = v[0] === 'in' ? (a < 1 ? 1.25 : 1) : a < 1.25 ? Math.min(2, 1.3 / a) : 1.02,
    t = new THREE.Vector3(...v[3]),
    p = new THREE.Vector3(...v[2]),
    pos = t.clone().add(p.sub(t).multiplyScalar(k));
  if (state.from) {
    // ракурс выбран при разобранном шкафе: сборка возвращает камеру в него, ползунок разборки ее не ведет
    state.from = [pos.clone(), t.clone()];
    state.hand = true;
  }
  to(pos, t, now);
  if (v[0] === 'in') {
    open.dl = open.dr = true;
    sync();
  }
  document.querySelectorAll('#views button').forEach(q => q.setAttribute('aria-pressed', q.dataset.v === v[0]));
  draw();
}

export function initViews() {
  $('views').innerHTML = VIEWS.map(v => `<button data-v="${v[0]}">${v[1]}</button>`).join('');
  $('views').onclick = e => {
    const v = VIEWS.find(v => v[0] === e.target.dataset.v);
    if (v) go(v);
  };
}
