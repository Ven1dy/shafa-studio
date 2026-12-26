/* Разборка на детали */
import { $, calm } from '../../../base/lib/dom.js';
import { aim, to } from '../input/camera.js';
import { draw } from '../render/loop.js';
import { size } from '../render/resize.js';
import { apply, mark } from '../input/select.js';
import { O, C } from '../render/stage.js';
import { state } from '../state.js';
import { tool } from '../tools/tools.js';
import { walkOff } from '../tools/walk.js';

let free = false;

const FAR = [
  [4700, 2500, 7600],
  [650, 1300, 100],
];

const far = () => {
  const g = C.aspect < 1.25 ? Math.min(2, 1.3 / C.aspect) : 1,
    t = new THREE.Vector3(...FAR[1]);
  return [new THREE.Vector3(...FAR[0]).sub(t).multiplyScalar(g).add(t), t];
};

export function boomTo(v) {
  const was = !!state.boom;
  state.boom = v;
  $('boom').value = Math.round(v * 100);
  $('boomV').textContent = Math.round(v * 100) + ' %';
  $('bBoom').textContent = v > 0.5 ? 'Собрать' : 'Разобрать';
  $('bTags').disabled = v <= 0.5;
  $('lTags').hidden = v <= 0.5;
  if (was !== !!v) {
    if (v) {
      state.ringT = calm.matches ? 0 : 0.01;
      state.from = state.from || [C.position.clone(), O.target.clone()];
    }
    apply();
  }
}

// разборка одной кнопкой: комната растворяется, детали расходятся по очереди, камера делает круг
export function burst() {
  // первый расчет размера ставит общий ракурс: до него в state.from попала бы начальная камера.
  // Во время снимка размер холста увеличен, менять его нельзя
  if (!state.hold) size();
  walkOff();
  if (state.edit) tool('shelf', false);
  if (state.load) tool('load', false);
  if (state.where) tool('where', false);
  const b1 = state.boom > 0.5 ? 0 : 1;
  if (b1) {
    if (state.cut) tool('cut', false);
    mark(null);
    state.onPick(null);
    /* Ракурс для возврата после сборки. Повторное нажатие во время разборки оставляет ракурс первого.
       Во время перелета (первый показ сцены, возврат после сборки) запоминается его цель, а не точка на пути */
    if (!(state.anim && state.anim.b && state.from)) state.from = aim();
    const f = far();
    to(f[0], f[1], false, 2600);
  } else {
    state.spin = 0;
    const v = state.view,
      a = C.aspect,
      k = a < 1.25 ? Math.min(2, 1.3 / a) : 1.02,
      t = new THREE.Vector3(...v[3]);
    to(
      state.from ? state.from[0] : t.clone().add(new THREE.Vector3(...v[2]).sub(t).multiplyScalar(k)),
      state.from ? state.from[1] : t,
      false,
      3000,
    );
    state.from = null;
  }
  if (calm.matches) {
    boomTo(b1);
    state.bs = b1;
  } else state.anim = { a: state.boom, b: b1, d: 3400 };
  draw();
}

export function initBoom() {
  O.addEventListener('start', () => {
    free = true;
    state.fly = null;
    state.spin = 0;
  });
  $('bTags').addEventListener('change', () => draw());
  $('boom').oninput = e => {
    walkOff();
    if (state.edit) tool('shelf', false);
    if (state.load) tool('load', false);
    if (state.where) tool('where', false);
    const n = e.target.value / 100;
    state.anim = null;
    state.spin = 0;
    if (!state.boom && n) {
      state.fly = null;
      state.from = [C.position.clone(), O.target.clone()];
      free = false;
    }
    if (n && state.cut) tool('cut', false);
    boomTo(n);
    if (state.from && !free) {
      const k = Math.min(1, n * 2.2),
        f = far();
      O.target.copy(state.from[1]).lerp(f[1], k);
      C.position.copy(state.from[0]).lerp(f[0], k);
      O.update();
    }
    if (!n) state.from = null;
    draw();
  };
  $('bBoom').onclick = burst;
}
