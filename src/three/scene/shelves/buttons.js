/* Правка полок: кнопки панели */
import { WC } from '../../../core/calc/index.js';
import { $ } from '../../../base/lib/dom.js';
import { draw } from '../render/loop.js';
import { copyS, mirror, edSave } from './edit.js';
import { kSave } from './keys.js';
import { SV, SF, edBar } from './view.js';
import { state } from '../state.js';
import { tool } from '../tools/tools.js';

export function initShelvesButtons() {
  SV.addEventListener('click', e => {
    const p = e.target.closest('.plus');
    if (!p || !state.edit) return;
    kSave();
    const s = +p.dataset.s,
      j = +p.dataset.j,
      n = SF.add(state.edit.S[s], j - 1);
    if (!n) return;
    const w = copyS();
    state.edit.S[s] = n;
    mirror(s);
    state.edit.sel = [s, j];
    edSave(w);
  });
  // панель скрыта вне правки полок, но нажатие из скрипта доходит и до скрытой кнопки
  $('shDel').onclick = () => {
    if (!state.edit) return;
    kSave();
    const [s, i] = state.edit.sel;
    if (state.edit.S[s].length <= SF.min) return;
    const w = copyS();
    state.edit.S[s].splice(i, 1);
    mirror(s);
    state.edit.sel = [s, Math.max(0, i - 1)];
    edSave(w);
  };
  $('shUndo').onclick = () => {
    if (!state.edit) return;
    kSave();
    const w = state.edit.hist.pop();
    if (w) {
      state.edit.both = state.edit.both && String(w[0]) === String(w[1]);
      state.onShelf(w);
    }
  };
  $('shBase').onclick = () => {
    if (!state.edit) return;
    kSave();
    const w = copyS();
    state.edit.S = [WC.SH0.slice(), WC.SH0.slice()];
    edSave(w);
  };
  $('shBoth').onchange = e => {
    if (!state.edit) return;
    kSave();
    state.edit.both = e.target.checked;
    if (state.edit.both) {
      const w = copyS();
      mirror(state.edit.sel[0]);
      edSave(w);
    }
    edBar();
    draw();
  };
  $('shOk').onclick = () => tool('shelf', false);
}
