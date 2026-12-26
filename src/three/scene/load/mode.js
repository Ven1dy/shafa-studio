/* Нагрузка на полки: вход, выход, камера, ползунки */
import { $ } from '../../../base/lib/dom.js';
import { boomTo } from '../parts/boom.js';
import { to } from '../input/camera.js';
import { VIEWS } from '../config.js';
import { draw } from '../render/loop.js';
import { size } from '../render/resize.js';
import { apply, mark } from '../input/select.js';
import { st, vis } from '../render/stage.js';
import { state } from '../state.js';
import { tool } from '../tools/tools.js';
import { go } from '../input/views.js';
import { walkOff } from '../tools/walk.js';
import { bendShelves } from './view.js';

const read = () => ({ kg: +$('ldA').value, on2: +$('ldB').value, rib: $('ldR').checked });

let unframed = false; // режим включен при скрытом окне сцены, ракурс еще не выставлен

export function loadOn(on) {
  if (!on) {
    state.load = null;
    bendShelves();
    $('ldbar').hidden = true;
    st.classList.remove('load');
    apply();
    size();
    go(VIEWS[2]);
    return;
  }
  walkOff();
  for (const k of ['cut', 'tape', 'xray']) if (state[k]) tool(k, false);
  if (state.split && !state.split.auto) tool('cmp', false);
  state.anim = null;
  state.spin = 0;
  if (state.boom) {
    boomTo(0);
    state.bs = 0;
  }
  state.from = null;
  mark(null);
  state.onPick(null);
  vis.shelf = vis.korpus = true;
  state.onLayer();
  state.load = read();
  $('ldbar').hidden = false;
  st.classList.add('load');
  size();
  bendShelves();
  apply();
  document.querySelectorAll('#views button').forEach(q => q.setAttribute('aria-pressed', false));
  frame();
}

/* Полки от нижней до 2100 мм помещаются между верхним краем окна и панелью с ползунками.
   У скрытого окна сцены размер 0: деление на h дало бы NaN в положении камеры, и камера уже не вернулась бы
   к числам. Поэтому ракурс откладывается до появления размера */
function frame() {
  const h = st.clientHeight,
    w = st.clientWidth;
  unframed = !h || !w;
  if (unframed) return;
  const free = Math.max(120, h - $('ldbar').offsetHeight - 100),
    // на широком экране справа стоит колонка инструментов
    wide = Math.max(200, w - (w > 760 ? 330 : 20)),
    low = Math.min(...state.b.parts.filter(q => ['sh', 'sn'].includes(q.code)).map(q => q.box[1])),
    tall = Math.max(((2340 - low) * h) / free, (1950 * h) / wide),
    y = 2180 + (74 * tall) / h - tall / 2,
    dist = tall / 0.6887, // высота кадра на расстоянии 1 при угле обзора 38 градусов
    x = state.b.W / 2;
  to(new THREE.Vector3(x + dist * 0.1, y + dist * 0.03, dist - 300), new THREE.Vector3(x, y, -300));
}

export function initLoadMode() {
  $('ldA').oninput =
    $('ldB').oninput =
    $('ldR').onchange =
      () => {
        if (!state.load) return;
        state.load = read();
        bendShelves();
        draw();
      };
  $('ldX').onclick = () => tool('load', false);
  // отложенный ракурс выставляется, когда окно сцены получит размер. Первый вызов size() ставит общий ракурс,
  // поэтому он идет раньше frame() при любом порядке наблюдателей размера
  new ResizeObserver(() => {
    if (!state.load || !unframed) return;
    size();
    frame();
  }).observe(st);
}
