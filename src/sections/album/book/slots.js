/* Копии страниц для разворотов */
import { slots, real } from './base.js';
import { state } from '../state.js';
import { $ } from '../../../base/lib/dom.js';

export function paper(n) {
  // копия страницы, содержимое видно сразу
  const e = $('pages').children[n - 1].cloneNode(true);
  e.dataset.n = n;
  e.querySelectorAll('img').forEach(i => (i.decoding = 'sync'));
  return e;
}

export function slot(n) {
  let e = slots.get(n);
  if (!e) {
    e = paper(n);
    e.style.transform = `scale(${state.G.k})`;
    slots.set(n, e);
  }
  return e;
}

export function put(side, n) {
  const q = state.G.el.querySelector('.sl.' + side);
  q.hidden = !real(n);
  const e = real(n) ? slot(n) : null;
  if (e ? q.firstChild !== e : q.firstChild) q.replaceChildren(...(e ? [e] : []));
}
