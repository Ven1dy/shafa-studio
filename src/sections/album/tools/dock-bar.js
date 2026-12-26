/* Нижняя панель альбома: поле номера страницы и ползунок с уменьшенной страницей */
import { last, real, right, left, cl } from '../book/base.js';
import { go, to } from '../book/fly.js';
import { place } from '../book/layout.js';
import { stop } from './dock.js';
import { state } from '../state.js';
import { mini } from '../wall/fill.js';
import { $ } from '../../../base/lib/dom.js';

export function enterPage(e) {
  stop();
  const n = parseInt(e.target.value, 10);
  if (n) to(n);
  if (!state.fl && state.G) place();
  e.target.blur();
}

export function selectNumber(e) {
  e.target.select();
}

/* Уменьшенная страница над ползунком: i - разворот под ползунком, n - его страница, правая, если она есть */
export function showPeek(e) {
  stop();
  if (!state.G) return; // альбом еще собирается, разворотов нет
  const i = +e.target.value,
    n = real(right(i)) ? right(i) : left(i),
    p = $('aPeek'),
    r = e.target.getBoundingClientRect();
  e.target.style.setProperty('--p', (100 * i) / (last() || 1) + '%');
  if (p.dataset.n !== '' + n) {
    p.dataset.n = n;
    const b = document.createElement('b');
    b.textContent = `${n}. ${state.pages[n - 1].title}`;
    p.replaceChildren(mini(n, 128), b);
  }
  p.hidden = false;
  p.style.left =
    cl(r.left + 8 + ((r.width - 16) * i) / (last() || 1), 90, innerWidth - 90) -
    $('p-album').getBoundingClientRect().left +
    'px';
}

export function seekPage(e) {
  $('aPeek').hidden = true;
  const i = +e.target.value;
  if (i !== state.s) go(i);
}

export function hidePeek() {
  $('aPeek').hidden = true;
}
