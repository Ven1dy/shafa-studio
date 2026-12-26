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

let free = false; // после запоминания state.from камеру двигал пользователь: ползунок ее не ведет
let put = null; // положение, в которое камеру поставил ползунок (после ограничений OrbitControls)

const FAR = [
  [4700, 2500, 7600],
  [650, 1300, 100],
];

const far = () => {
  const g = C.aspect < 1.25 ? Math.min(2, 1.3 / C.aspect) : 1,
    t = new THREE.Vector3(...FAR[1]);
  return [new THREE.Vector3(...FAR[0]).sub(t).multiplyScalar(g).add(t), t];
};

// камера, которую ставит ползунок при доле разборки n: путь от ракурса state.from к дальней точке
const slide = n => {
  const k = Math.min(1, n * 2.2),
    f = far();
  return [state.from[0].clone().lerp(f[0], k), state.from[1].clone().lerp(f[1], k)];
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
    /* Ракурс для возврата после сборки остается прежним, если разборка уже идет или камеру поставил ползунок.
       Иначе запоминается цель текущего перелета (первый показ сцены, возврат после сборки) либо текущая камера */
    const cam = aim();
    if (!(state.from && ((state.anim && state.anim.b) || (put && put.distanceTo(cam[0]) < 1)))) state.from = cam;
    free = false; // дальше камеру ведет разборка: щелчок по модели до нажатия не отменяет возврат ползунком
    const f = far();
    to(f[0], f[1], false, 2600);
  } else {
    state.spin = 0;
    // без state.from (повторное нажатие во время сборки) цель возврата - цель идущего перелета либо текущая камера
    const back = state.from || aim();
    to(back[0], back[1], false, 3000);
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
    // разрез выключается до запоминания ракурса: его выключение запускает перелет к state.view
    if (n && state.cut) tool('cut', false);
    if (!state.boom && n) {
      /* Во время перелета запоминается его цель: ползунок ведет камеру от нее, возврат на 0 приводит в нее же.
         Ракурс, запомненный кнопкой "Разобрать" до первого кадра разборки, остается: цель перелета здесь - дальняя точка */
      state.from = state.from || aim();
      free = false;
    }
    boomTo(n);
    if (state.from && !free) {
      // камеру ведет ползунок: идущий перелет заменил бы ее положение на следующем кадре
      state.fly = null;
      const [p, t] = slide(n);
      C.position.copy(p);
      O.target.copy(t);
      O.update();
      put = C.position.clone();
    }
    if (!n) state.from = null;
    draw();
  };
  $('bBoom').onclick = burst;
}
