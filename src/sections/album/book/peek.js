/* Приподнятый угол страницы */
import { st, at, last, right, left, leaves, cl } from './base.js';
import { begin, pose, end } from './flip.js';
import { to } from './fly.js';
import { stop } from '../tools/dock.js';
import { lensOn } from '../tools/lens.js';
import { popped } from '../model3d.js';
import { rib } from '../tools/ribbon.js';
import { stamp } from '../tools/stamps.js';
import { state } from '../state.js';
import { calm } from '../../../base/lib/dom.js';

/* Край листа приподнимается под указателем */
export function lift(f) {
  if (state.peek && state.peek.f === f) return;
  unpeek();
  if (
    state.fl ||
    state.zoom ||
    popped ||
    state.pencil ||
    lensOn ||
    calm.matches ||
    (f ? state.s >= last() : state.s <= 0)
  )
    return;
  const key = f ? right(state.s) + '-' + left(state.s + 1) : right(state.s - 1) + '-' + left(state.s);
  if (!leaves.has(key)) return;
  const F = begin(f ? state.s + 1 : state.s - 1, true);
  state.peek = F;
  const t0 = performance.now(),
    tick = now => {
      if (state.peek !== F || state.fl !== F) return;
      const x = cl((now - t0) / 260, 0, 1);
      pose(F, [0.055 * (1 - (1 - x) ** 3)]);
      if (x < 1) F.raf = requestAnimationFrame(tick);
    };
  F.raf = requestAnimationFrame(tick);
}

export function unpeek() {
  if (!state.peek) return;
  const F = state.peek;
  state.peek = null;
  if (state.fl === F) {
    cancelAnimationFrame(F.raf);
    end(F, false);
  }
}

export function initBookPeek() {
  st.addEventListener('click', e => {
    const b = e.target.closest('.mk [data-go]');
    if (b) {
      stop();
      to(+b.dataset.go);
      return;
    }
    const k = e.target.closest('.mkb');
    if (k) {
      if (!state.pencil) stamp(k.dataset.k);
      return;
    }
    if (e.target.closest('.rb')) {
      stop();
      if (at(rib) !== state.s) to(rib);
    }
  });
}
