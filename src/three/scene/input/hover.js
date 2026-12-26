/* Подсказка под указателем */
import { $ } from '../../../base/lib/dom.js';
import { esc, f1 } from '../../../base/lib/format.js';
import { draw } from '../render/loop.js';
import { cv, hitAt } from './pointer.js';
import { render1 } from '../render/render.js';
import { st } from '../render/stage.js';
import { state } from '../state.js';
import { snap } from '../tools/tape.js';

let hv = null;
let hr = 0;

export const tip = (e, q) => {
  const t = $('tip');
  t.hidden = !q;
  if (!q) return;
  const r = st.getBoundingClientRect(),
    w = q.n ? state.b.rows[q.n - 1] : null;
  t.innerHTML = `<b>${w ? '№' + w.n + ' ' : ''}${esc(q.name)}</b>${w ? `<span>${f1(w.L)} x ${f1(w.W)} мм</span>` : ''}`;
  t.style.left = Math.min(e.clientX - r.left + 16, st.clientWidth - t.offsetWidth - 8) + 'px';
  t.style.top = Math.min(e.clientY - r.top + 18, st.clientHeight - t.offsetHeight - 8) + 'px';
};

export function initHover() {
  cv.addEventListener('pointermove', e => {
    if (state.edit || state.load || state.where || e.pointerType !== 'mouse' || e.buttons) return;
    hv = e;
    if (!hr)
      hr = requestAnimationFrame(() => {
        hr = 0;
        if (!hv) return;
        if (state.tape) {
          state.tape.h = snap(hv);
          render1();
          return;
        }
        const h = hitAt(hv);
        tip(hv, h && h.object.userData.q);
      });
  });
  cv.addEventListener('pointerleave', () => {
    hv = null;
    tip(null);
    if (state.tape) {
      state.tape.h = null;
      draw();
    }
  });
}
