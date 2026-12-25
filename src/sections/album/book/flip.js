/* Перелистывание */
import { halt, alive } from '../anim/play.js';
import { right, left, leaves, real, shift, cl } from './base.js';
import { place } from './layout.js';
import { leaf, bend } from './leaf.js';
import { lower, ahead } from './render.js';
import { put } from './slots.js';
import { spot1 } from '../tools/jump.js';
import { popped, scene3, stance } from '../model3d.js';
import { note, light } from '../tools/notes.js';
import { ribbon } from '../tools/ribbon.js';
import { state } from '../state.js';
import { Popup } from '../../../three/popup/index.js';

/* Перелистывание: d шагов вперед или назад, при переходе через несколько страниц летит пачка до 4 листов */
export function begin(t, hold) {
  halt();
  note('');
  light(0);
  state.side = null;
  clearTimeout(state.idle);
  const f = t > state.s,
    K = hold ? 1 : Math.min(4, Math.abs(t - state.s)),
    list = [];
  for (let j = 0; j < K; j++) {
    const a = f ? (j ? 0 : right(state.s)) : j === K - 1 ? right(t) : 0,
      b = f ? (j === K - 1 ? left(t) : 0) : j ? 0 : left(state.s);
    let L = leaf(a, b);
    if (list.includes(L)) {
      leaves.delete(L.key);
      L = leaf(a, b);
    }
    list.push(L);
    bend(L, f ? 0 : 1);
    L.el.style.zIndex = 20 + K - j;
  }
  if (f) put('r', right(t));
  else put('l', left(t));
  if (!real(f ? right(t) : left(t)))
    for (const x of ['.bd.', '.ed.']) state.G.el.querySelector(x + (f ? 'r' : 'l')).hidden = true;
  state.G.el.classList.add('go');
  state.fl = { t, f, K, list, from: shift(state.s), to: shift(t), q: 0, base: 0, hold };
  return state.fl;
}

export function pose(F, ps) {
  // ps: доля пути каждого листа, 0..1
  let m = 0;
  F.list.forEach((L, j) => {
    const p = F.f ? ps[j] : 1 - ps[j];
    m += ps[j] / F.K;
    bend(L, p);
    if (state.G.one) L.el.style.opacity = p > 0.62 ? cl((1 - p) / 0.38, 0, 1).toFixed(3) : '';
    L.el.style.zIndex = ps[j] < 0.5 ? 20 + F.K - j : 40 + j;
  });
  F.q = m;
  const h = Math.sin(Math.PI * m),
    P = F.f ? m : 1 - m,
    g = cl((m - F.base) / (1 - F.base), 0, 1), // путь книги: начинается после приподнятого угла
    rise = Math.sin(Math.PI * g);
  if (popped) {
    const k = m > 0.5;
    if (state.side !== k) {
      state.side = k;
      Popup.ctx(scene3(k ? F.t : state.s));
    }
  }
  stance(F.from + (F.to - F.from) * g, rise, F.hold && g < 0.08 ? 0 : rise);
  state.G.el.querySelector('.cs.r').style.opacity = (h * cl(1.5 - P * 1.5, 0, 1) * 0.8).toFixed(3);
  state.G.el.querySelector('.cs.l').style.opacity =
    state.G.one || !real(left(F.f ? state.s : F.t)) ? 0 : (h * cl(P * 1.5 - 0.5, 0, 1) * 0.9).toFixed(3);
}

export function end(F, ok) {
  state.fl = null;
  if (ok) state.s = F.t;
  state.G.el.classList.remove('go');
  F.list.forEach(L => {
    if (!L.a || (!L.b && !state.G.one)) {
      L.el.remove();
      leaves.delete(L.key);
    }
  });
  place();
  lower();
  ahead();
  if (ok) {
    alive();
    ribbon(true);
    spot1();
  }
}

export function finish() {
  if (state.fl) {
    cancelAnimationFrame(state.fl.raf);
    const F = state.fl;
    end(F, !F.back);
  }
}
