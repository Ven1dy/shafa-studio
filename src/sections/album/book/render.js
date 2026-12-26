/* Вывод разворота и подготовка соседних */
import { rise } from '../anim/movie.js';
import { alive } from '../anim/play.js';
import { leaves, right, cl, last, left, slots, real, at } from './base.js';
import { layout, place } from './layout.js';
import { bend, leaf } from './leaf.js';
import { dropPeek } from './peek.js';
import { slot } from './slots.js';
import { state } from '../state.js';
import { calm } from '../../../base/lib/dom.js';

export function drop() {
  if (!state.fl) return;
  cancelAnimationFrame(state.fl.raf);
  state.fl = null;
}

/* Книга снята: перелистывание, поднятый угол и отложенная подготовка листов остановлены. Пока state.G пуст, их
   таймеры и кадры не должны срабатывать: номера страниц считаются по state.G.one, листы вставляются в state.G.el */
export function closeBook() {
  dropPeek();
  drop();
  clearTimeout(state.idle);
  state.G = null;
}

export function lower() {
  leaves.forEach(L => {
    L.el.style.zIndex = -1;
    L.el.style.opacity = '';
    bend(L, state.G.one || L.a === right(state.s) ? 0 : 1);
  });
  [...state.G.el.querySelectorAll('.cs')].forEach(c => (c.style.opacity = 0));
}

/* Строит книгу и показывает страницу n, без n - прежний разворот. Возвращает false, если книге нет места: тогда
   state.G не меняется, а номер разворота считать не по чему */
export function render(n) {
  if (!layout()) return false;
  if (n) state.s = at(n);
  state.s = cl(state.s, 0, last());
  place();
  if (!state.born) rise();
  else alive();
  ahead();
  return true;
}

export function ahead() {
  // соседние листы готовятся заранее, пока книга лежит спокойно
  clearTimeout(state.idle);
  // анимация появления книги вызывает ahead() по окончании, книга к этому времени может быть снята
  if (!state.G || state.zoom || calm.matches) return;
  const jobs = [];
  const R = i => () => {
    if (!leaves.has(right(i) + '-' + left(i + 1)))
      bend(leaf(right(i), left(i + 1)), i < state.s && !state.G.one ? 1 : 0);
  };
  if (state.s < last())
    jobs.push(
      () => slotIf(right(state.s + 1)),
      R(state.s),
      () => slotIf(left(state.s + 1)),
    );
  if (state.s > 0)
    jobs.push(
      () => slotIf(left(state.s - 1)),
      R(state.s - 1),
      () => slotIf(right(state.s - 1)),
    );
  const next = () => {
    if (state.fl || !jobs.length) return;
    jobs.shift()();
    state.idle = setTimeout(next, 60);
  };
  state.idle = setTimeout(next, 260);
  const keep = new Set(
    [state.s - 1, state.s, state.s + 1].filter(i => i >= 0 && i <= last()).flatMap(i => [left(i), right(i)]),
  );
  slots.forEach((e, n) => {
    if (!keep.has(n)) slots.delete(n);
  });
  leaves.forEach((L, k) => {
    if (
      L.key !== right(state.s) + '-' + left(state.s + 1) &&
      !(state.s > 0 && L.key === right(state.s - 1) + '-' + left(state.s))
    ) {
      L.el.remove();
      leaves.delete(k);
    }
  });
}

const slotIf = n => {
  if (real(n)) slot(n);
};
