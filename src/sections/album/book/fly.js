/* Перелистывание: движение до конца или обратно, переход к развороту */
import { halt, alive } from '../anim/play.js';
import { cl, ez, last, st, at } from './base.js';
import { pose, end, finish, begin } from './flip.js';
import { place } from './layout.js';
import { takePeek, unpeek } from './peek.js';
import { lower, ahead } from './render.js';
import { rustle } from '../sound.js';
import { state } from '../state.js';
import { wall } from '../wall/fill.js';
import { shutWall } from '../wall/open.js';
import { calm, $ } from '../../../base/lib/dom.js';

export function fly(F, back) {
  // от текущего положения до конца или обратно
  F.hold = false;
  F.back = back;
  const q0 = F.q,
    one = F.K === 1,
    D1 = one ? Math.max(260, 660 * (back ? q0 : 1 - q0)) : 460,
    gap = one ? 0 : 70,
    tot = D1 + gap * (F.K - 1);
  let t0 = 0,
    warm = 0;
  if (!back) rustle(F.K);
  const tick = now => {
    if (state.fl !== F) return;
    if (warm < 2 && !q0) {
      warm++;
      F.raf = requestAnimationFrame(tick);
      return;
    }
    t0 = t0 || now;
    const u = now - t0;
    pose(
      F,
      F.list.map((L, j) => {
        const x = cl((u - gap * j) / D1, 0, 1),
          e = q0 ? 1 - (1 - x) ** 3 : ez(x);
        return back ? q0 * (1 - e) : q0 + (1 - q0) * e;
      }),
    );
    if (u < tot) F.raf = requestAnimationFrame(tick);
    else end(F, !back);
  };
  F.raf = requestAnimationFrame(tick);
}

export function go(t, still) {
  if (!state.G) return;
  if (!wall.hidden) shutWall();
  unpeek();
  finish();
  t = cl(t, 0, last());
  if (t === state.s) return;
  if (state.zoom || still || calm.matches || document.hidden) {
    halt();
    state.s = t;
    place();
    lower();
    if (state.zoom) st.scrollTo(0, 0);
    alive();
    ahead();
    return;
  }
  fly(begin(t));
}

/* Переход к странице n. Пока альбом не собран, число страниц неизвестно: номер сохраняется как есть,
   а пределы применяет render() после сборки */
export const to = n => {
  if (state.dirty[state.doc] || !state.G || $('p-album').hidden) {
    state.want = Math.max(1, n);
    return;
  }
  go(at(cl(n, 1, Math.max(1, state.pages.length))));
};

export const turn = d => {
  if (!state.G) return;
  const F = takePeek(d > 0);
  if (F) return fly(F);
  unpeek();
  finish();
  go(state.s + d);
};
