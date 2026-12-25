/* Перелистывание мышью и пальцем */
import { movie } from '../anim/movie.js';
import { st, last, cl, real, right } from './base.js';
import { liftCorner, turnModel } from './drag.js';
import { finish, begin, pose } from './flip.js';
import { fly, turn } from './fly.js';
import { settle, unpeek } from './peek.js';
import { stop } from '../tools/dock.js';
import { inkDown, inkMove, inkUp } from '../ink/draw.js';
import { jump } from '../tools/jump.js';
import { lensOn, lensMove, glass } from '../tools/lens.js';
import { popped } from '../model3d.js';
import { partAt, note, light, hover } from '../tools/notes.js';
import { state } from '../state.js';
import { $, calm } from '../../../base/lib/dom.js';
import { Popup } from '../../../three/popup/index.js';

export let dr = null;

export const spot = e => {
  const r = state.G.el.getBoundingClientRect(),
    x = e.clientX - r.left;
  return {
    x: state.G.one ? x : x - state.G.pw,
    r,
    in: x > -30 && x < r.width + 30 && e.clientY > r.top - 10 && e.clientY < r.bottom + 10,
  };
};

const up = e => {
  if (state.draws) return inkUp(e);
  if (!dr || e.pointerId !== dr.id) return;
  const d = dr;
  dr = null;
  if (d.F) {
    if (state.fl === d.F) {
      const v = d.f ? -d.v : d.v;
      fly(d.F, e.type === 'pointercancel' ? true : !((d.F.q > 0.33 && v > -0.3) || v > 0.45));
    }
    return;
  }
  if (d.moved || e.type === 'pointercancel' || !st.contains(e.target)) return;
  if (d.spin) {
    const b = st.getBoundingClientRect(),
      x = e.clientX - b.left,
      y = e.clientY - b.top;
    if (Popup.over(x, y)) {
      const q = Popup.hit(x, y);
      if (q && q.n) jump(partAt(q.n), q.n);
      return;
    }
  }
  if (d.go) return jump(+d.go.dataset.go, 0, d.go);
  if (d.no) return jump(partAt(+d.no.dataset.n), +d.no.dataset.n, d.no);
  if (d.live) return movie(d.live, true);
  if (state.zoom || !d.p.in) return;
  const x = d.p.x / state.G.pw;
  turn(
    state.G.one
      ? x < 0.35
        ? -1
        : 1
      : state.s === 0
        ? 1
        : state.s === last() && !real(right(state.s))
          ? -1
          : x < 0
            ? -1
            : 1,
  );
};

export function initBookPointer() {
  st.addEventListener('pointerdown', e => {
    if (!state.G || e.button || e.target.closest('button')) return;
    stop();
    if (state.pencil) return inkDown(e);
    const p = spot(e),
      on = q => (state.peek ? null : e.target.closest(q)); // под поднятым углом лежит уже следующая страница
    dr = {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      sx: st.scrollLeft,
      sy: st.scrollTop,
      p,
      go: on('[data-go]'),
      no: on('[data-n]:not(.pg)'),
      spin: popped,
      live: on('.live'),
      t: e.timeStamp,
      v: 0,
      lx: e.clientX,
    };
  });
  addEventListener('pointermove', e => {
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
  });
  addEventListener('pointerup', up);
  addEventListener('pointercancel', up);
  st.addEventListener('pointerleave', () => {
    if (!dr) settle();
    note('');
    light(0);
    glass.hidden = true;
  });
  st.addEventListener('pointermove', hover);
  st.addEventListener('dragstart', e => e.preventDefault());
}
