/* Места хранения: камера для обзора шкафа и подлета к месту */
import { $ } from '../../../base/lib/dom.js';
import { to } from '../input/camera.js';
import { C, st } from '../render/stage.js';
import { state } from '../state.js';
import { bounds } from './view.js';

const SPAN = 0.6887; // высота кадра на расстоянии 1 при угле обзора 38 градусов

/* Направление от места к камере. Боковой модуль виден из прохода, ящик - сверху */
const LOOK = {
  shelf: s => [s ? -1.3 : 1.3, 0.35, 1],
  drawer: s => [s ? -0.8 : 0.8, 1, 1],
  top: () => [0, 0.03, 1],
  rod: () => [0, 0.12, 1],
  stand: () => [1, 0.8, 0.7],
};

/* Доля ширины сцены справа под боковой панелью и инструментами. На телефоне они ниже */
function covered() {
  if (innerWidth <= 760 || !st.clientWidth) return 0;
  const side = $('whP').closest('.side').offsetWidth;
  return Math.min(0.6, (side + $('tools').offsetWidth + 42) / st.clientWidth);
}

/* Предмет шириной wide и высотой tall, мм, помещается в открытой части сцены. least - наименьшее расстояние */
function aim(target, look, wide, tall, least) {
  const hid = covered(),
    dir = new THREE.Vector3(...look).normalize(),
    dist = Math.max(least, tall / SPAN, wide / (SPAN * C.aspect * (1 - hid))),
    right = new THREE.Vector3(0, 1, 0).cross(dir).normalize(),
    t = target.clone().addScaledVector(right, (hid / 2) * dist * SPAN * C.aspect);
  to(t.clone().addScaledVector(dir, dist), t);
}

/* Оба модуля видны целиком, открытые двери обращены к камере торцом */
export const overview = () => aim(new THREE.Vector3(state.b.W / 2, 1080, 0), [0, 0.09, 1], state.b.W + 200, 2350, 3300);

export function flyTo(p) {
  const b = bounds(p, 1),
    t = b.getCenter(new THREE.Vector3()),
    size = b.getSize(new THREE.Vector3()).length();
  // за боковыми модулями секция не видна, цель - ее открытая часть
  if (p.kind === 'top') t.x = Math.max(520, Math.min(state.b.W - 520, t.x));
  aim(t, LOOK[p.kind](p.side), size * 1.25, size * 1.25, 1700);
}
