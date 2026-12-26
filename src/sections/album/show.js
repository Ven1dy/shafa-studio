/* Показ раздела и изменение размера окна */
import { st, small, right, cl, at, last } from './book/base.js';
import { go } from './book/fly.js';
import { layout, place } from './book/layout.js';
import { ahead, closeBook, render } from './book/render.js';
import { use } from './book/use.js';
import { done } from './config.js';
import { inks } from './ink/ink.js';
import { popped, popRaf } from './model3d.js';
import { labels } from './pages/labels.js';
import { make } from './pages/make.js';
import { stamps } from './tools/stamps.js';
import { state } from './state.js';
import { $ } from '../../base/lib/dom.js';
import { Mats } from '../../view/mats/index.js';

let size = '';

export async function show() {
  const my = state.doc,
    fresh = state.dirty[my];
  if (fresh) {
    closeBook();
    st.innerHTML = `<p class="load">${my === 'a' ? 'Собираю альбом...' : 'Собираю бирки...'}</p>`;
    if (document.fonts) await document.fonts.ready;
    await Mats.ready();
    await new Promise(r => setTimeout(r, 30));
    // за время ожидания выбран другой документ: сборка заменила бы его страницы в state.pages
    if (my !== state.doc) return;
    if (state.dirty[my]) {
      state.name = state.D.name(); // записи проектов прочитаны, пока загружались шрифты
      my === 'a' ? make() : labels();
      state.dirty[my] = false;
      state.reel = my === 'a' ? {} : state.reel;
    }
  }
  use();
  stamps();
  inks();
  if (state.G && !fresh && state.G.el.isConnected && state.G.for === done[state.doc]) {
    if (state.want) {
      const n = state.want;
      state.want = 0;
      go(at(n));
    }
    return;
  }
  size = st.clientWidth + 'x' + (small() ? 0 : st.clientHeight);
  // страница из state.want остается до следующего показа, если книгу не удалось разместить
  if (render(state.want)) state.want = 0;
}

export function initShow() {
  const ro = new ResizeObserver(() => {
    const z = st.clientWidth + 'x' + (small() ? 0 : st.clientHeight);
    if (state.dirty[state.doc] || $('p-album').hidden || !st.clientWidth || (z === size && state.G)) return;
    size = z;
    // layout() прерывает перелистывание: книга строится на развороте, к которому оно шло
    const F = state.fl,
      s = F && !F.hold && !F.back ? F.t : state.s,
      n = state.G ? right(s) : state.want || 1;
    if (state.tl && state.tl < 1) {
      state.tl = popped ? 1 : 0;
      cancelAnimationFrame(popRaf);
    }
    if (layout()) {
      state.want = 0;
      state.s = cl(at(Math.min(n, state.pages.length)), 0, last());
      place();
      ahead();
    }
  });
  ro.observe(st);
}
