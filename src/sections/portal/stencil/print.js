/* Шаблоны 1:1: печать. Листы лежат в #st10P, класс st10-on на время печати скрывает остальную страницу */
import { $ } from '../../../base/lib/dom.js';

const root = document.documentElement;

export function clearPrint() {
  root.classList.remove('st10-on');
  $('st10P').replaceChildren();
}

export function printSheets(list) {
  $('st10P').innerHTML = list.join('');
  root.classList.add('st10-on');
  print();
}
