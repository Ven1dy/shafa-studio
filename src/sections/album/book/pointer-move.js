/* Движение указателя по окну: прокрутка увеличенной страницы и перелистывание за указателем */
import { st, last, cl } from './base.js';
import { liftCorner, turnModel } from './drag.js';
import { finish, begin, pose } from './flip.js';
import { unpeek } from './peek.js';
import { dr } from './pointer.js';
import { inkMove } from '../ink/draw.js';
import { lensOn, lensMove } from '../tools/lens.js';
import { state } from '../state.js';
import { $, calm } from '../../../base/lib/dom.js';

export function pointerMove(e) {
  if (!state.G || $('p-album').hidden) return;
  if (state.draws) return inkMove(e);
  if (lensOn) lensMove(e);
  if (!dr) {
    return liftCorner(e);
  }
  if (e.pointerId !== dr.id) return;
  const dx = e.clientX - dr.x,
    dy = e.clientY - dr.y;
  if (dr.spin) {
    return turnModel(e, dx, dy);
  }
  dr.v = 0.7 * dr.v + (0.3 * (e.clientX - dr.lx)) / Math.max(1, e.timeStamp - dr.t);
  dr.t = e.timeStamp;
  dr.lx = e.clientX;
  if (state.zoom) {
    if (e.pointerType === 'mouse') {
      st.scrollLeft = dr.sx - dx;
      st.scrollTop = dr.sy - dy;
    }
    if (Math.abs(dx) + Math.abs(dy) > 6) dr.moved = true;
    return;
  }
  if (!dr.F) {
    if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(dy)) return;
    dr.moved = true;
    const f = dx < 0;
    if (calm.matches || (f ? state.s >= last() : state.s <= 0)) return;
    unpeek();
    finish();
    if (f ? state.s >= last() : state.s <= 0) return;
    dr.F = begin(f ? state.s + 1 : state.s - 1, true);
    dr.f = f;
    try {
      st.setPointerCapture(e.pointerId);
    } catch (x) {}
  }
  if (state.fl === dr.F) pose(dr.F, [cl((dr.f ? -dx : dx) / (state.G.pw * (state.G.one ? 1 : 1.55)), 0, 1)]);
}
