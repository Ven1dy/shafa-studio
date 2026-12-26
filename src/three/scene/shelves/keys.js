/* Правка полок: клавиатура */
import { $ } from '../../../base/lib/dom.js';
import { draw } from '../render/loop.js';
import { edSave, copyS, edMove } from './edit.js';
import { SV, SF, edBar } from './view.js';
import { state } from '../state.js';

let kt = 0;
let kw = null;

export const kSave = () => {
  clearTimeout(kt);
  if (kw && state.edit) {
    const w = kw;
    kw = null;
    edSave(w);
  }
};

/* Отменяет отложенную запись. Возвращает высоты полок, которые не записаны, или null */
export function takeShelves() {
  clearTimeout(kt);
  const S = kw && state.edit ? copyS() : null;
  kw = null;
  return S;
}

export function initShelvesKeys() {
  SV.addEventListener('keydown', e => {
    const g = e.target.closest('.grip');
    if (!g || !state.edit || state.edit.drag) return;
    const s = +g.dataset.s,
      i = +g.dataset.i,
      d = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1, PageUp: 10, PageDown: -10 }[e.key];
    if (e.key === 'Delete') {
      state.edit.sel = [s, i];
      $('shDel').click();
      e.preventDefault();
      return;
    }
    if (!d) return;
    e.preventDefault();
    e.stopPropagation();
    state.edit.sel = [s, i];
    const cur = state.edit.S[s][i],
      w = copyS(),
      st1 = d * (e.shiftKey ? 10 : 1);
    for (let k = 0; k < 170; k++) {
      const v = SF.fit(state.edit.S[s], i, cur + st1 + Math.sign(d) * k);
      if (v !== null && (v - cur) * d > 0) {
        if (!kw) kw = w;
        edMove(s, i, v, true);
        break;
      }
    }
    clearTimeout(kt);
    kt = setTimeout(kSave, 500);
  });
  SV.addEventListener('focusin', e => {
    const g = e.target.closest('.grip');
    if (g && state.edit && !state.edit.drag) {
      state.edit.sel = [+g.dataset.s, +g.dataset.i];
      edBar();
      draw();
    }
  });
}
