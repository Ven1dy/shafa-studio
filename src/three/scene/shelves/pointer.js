/* Правка полок: мышь и палец */
import { $ } from '../../../base/lib/dom.js';
import { cv, hitAt } from '../input/pointer.js';
import { grab, edMove, drop } from './edit.js';
import { shM, yAt } from './view.js';
import { st } from '../render/stage.js';
import { state } from '../state.js';

export function initShelvesPointer() {
  st.addEventListener(
    'pointerdown',
    e => {
      if (!state.edit) return;
      if (e.target === cv) {
        const h = hitAt(e),
          q = h && h.object.userData.q;
        if (q && q.code === 'sn')
          $('edT').innerHTML = '<b>Полка вместо ящиков</b><span>Ее высота зависит от числа ящиков.</span>';
        if (!q || q.code !== 'sh') return;
        const i = shM(q.side).indexOf(h.object) - 1;
        if (i >= 0) grab(q.side, i, e, cv);
        else {
          $('edT').innerHTML = '<b>Нижняя полка</b><span>Лежит на боковине ящиков, ее высота не меняется.</span>';
        }
      } else {
        const g = e.target.closest('.grip');
        if (g) {
          e.preventDefault();
          g.focus({ preventScroll: true });
          grab(+g.dataset.s, +g.dataset.i, e, g);
        }
      }
    },
    true,
  );
  st.addEventListener(
    'pointermove',
    e => {
      const d = state.edit && state.edit.drag;
      if (!d || d.id !== e.pointerId) return;
      const y = yAt(e);
      if (y !== null) edMove(d.s, d.i, y + d.d);
    },
    true,
  );
  for (const t of ['pointerup', 'pointercancel'])
    st.addEventListener(
      t,
      e => {
        if (state.edit && state.edit.drag && state.edit.drag.id === e.pointerId) drop();
      },
      true,
    );
}
