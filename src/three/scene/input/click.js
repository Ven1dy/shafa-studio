/* Щелчок по модели */
import { sync } from '../parts/doors.js';
import { draw } from '../render/loop.js';
import { cv, dn, hitAt } from './pointer.js';
import { mark } from './select.js';
import { open, O } from '../render/stage.js';
import { state } from '../state.js';
import { snap } from '../tools/tape.js';

export function initClick() {
  cv.addEventListener('pointerup', e => {
    if (state.edit || state.load || state.where) return;
    if (!dn || Math.hypot(e.clientX - dn[0], e.clientY - dn[1]) > 8 || e.timeStamp - dn[2] > 600) return;
    if (state.tape) {
      const p = snap(e);
      if (p) {
        if (state.tape.p.length > 1) state.tape.p = [];
        state.tape.p.push(p);
        state.tape.h = null;
        draw();
        state.onTool('tape');
      }
      return;
    }
    const h = hitAt(e);
    if (!h) {
      if (!state.walk) {
        mark(null);
        state.onPick(null);
      }
      return;
    }
    const q = h.object.userData.q;
    if (!state.walk) {
      mark([h.object]);
      state.onPick(q, true);
    }
    if (q.move) {
      open[q.move.id] = !open[q.move.id];
      sync();
      draw();
    }
  });
  O.addEventListener('change', draw);
}
