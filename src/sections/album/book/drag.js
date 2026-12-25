/* Движение указателя над книгой: угол страницы, поворот модели */
import { st, cl, shift } from './base.js';
import { settle, lift } from './peek.js';
import { spot, dr } from './pointer.js';
import { stance } from '../model3d.js';
import { state } from '../state.js';
import { Popup } from '../../../three/popup/index.js';

const EDGE = 0.94, // поле страницы без содержимого, доля ширины: здесь угол поднимается
  HOLD = 0.92; // поднятый угол опускается ближе к корешку, чтобы не дрожать на границе

/* Указатель без нажатия: приподнимает угол страницы */
export function liftCorner(e) {
  if (
    e.pointerType !== 'mouse' ||
    (state.fl && state.fl !== state.peek) ||
    !st.contains(e.target) ||
    e.target.closest('button')
  )
    return settle();
  const p = spot(e),
    x = p.x / state.G.pw,
    edge = f => (state.peek && state.peek.f === f ? HOLD : EDGE);
  if (p.in && x > edge(true)) lift(true);
  else if (p.in && !state.G.one && x < -edge(false)) lift(false);
  else settle();
}

/* Перетаскивание: поворот модели над книгой */
export function turnModel(e, dx, dy) {
  if (!dr.moved && Math.abs(dx) + Math.abs(dy) < 5) return;
  if (!dr.moved) {
    dr.moved = true;
    try {
      st.setPointerCapture(e.pointerId);
    } catch (x) {}
  }
  Popup.turn((e.clientX - dr.lx) * 0.009);
  state.tilt = cl(state.tilt - (e.clientY - (dr.ly || dr.y)) * 0.004, 0.55, 1.28);
  dr.lx = e.clientX;
  dr.ly = e.clientY;
  if (!state.fl) stance(shift(state.s), 0);
  return;
}
