/* Движение указателя над книгой: угол страницы, поворот модели */
import { st, cl, shift } from './base.js';
import { unpeek, lift } from './peek.js';
import { spot, dr } from './pointer.js';
import { stance } from '../model3d.js';
import { state } from '../state.js';
import { Popup } from '../../../three/popup/index.js';

/* Указатель без нажатия: приподнимает угол страницы */
export function liftCorner(e) {
  if (
    e.pointerType !== 'mouse' ||
    (state.fl && state.fl !== state.peek) ||
    !st.contains(e.target) ||
    e.target.closest('button,[data-go]')
  ) {
    if (state.peek) unpeek();
    return;
  }
  const p = spot(e),
    x = p.x / state.G.pw;
  if (p.in && x > (state.G.one ? 0.86 : 0.84)) lift(true);
  else if (p.in && !state.G.one && x < -0.84) lift(false);
  else unpeek();
  return;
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
