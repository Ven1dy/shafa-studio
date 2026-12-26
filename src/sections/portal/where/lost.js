/* "Где что лежит": записи без места - перенос, удаление, возврат */
import { $ } from '../../../base/lib/dom.js';
import { Store } from '../../../base/store/index.js';
import { inverse } from '../backup/data.js';
import { state } from '../state.js';
import { keyOf, moved, records } from './data.js';
import { save } from './text.js';

let undo = null; // { made: записанные значения, back: прежние }

export const forget = () => (undo = null);

/* Возврат доступен, пока эти записи не изменены после переноса */
export function canUndo() {
  if (undo && Object.entries(undo.made).some(([k, v]) => (Store.get(k) ?? null) !== v)) forget();
  return !!undo && !state.guest;
}

function settle(change) {
  save();
  undo = { made: change, back: inverse(Store.all(), change) };
  Store.put(change);
}

export function initLost() {
  $('whG').onclick = e => {
    const { mv, rm } = e.target.dataset;
    if (state.guest) return;
    if (rm) settle({ [keyOf(rm)]: null });
    if (mv) settle(moved(records(Store.all()), mv, e.target.parentNode.querySelector('select').value));
  };
  $('whU').querySelector('button').onclick = () => {
    if (!canUndo()) return;
    const { back } = undo;
    forget();
    Store.put(back);
  };
}
