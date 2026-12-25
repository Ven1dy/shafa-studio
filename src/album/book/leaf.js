/* Перелистываемый лист и его изгиб */
import { leaves, real, small, cl } from './base.js';
import { paper } from './slots.js';
import { state } from '../state.js';

/* Лист: вертикальные полосы, у каждой лицо и оборот. 0 означает страницу-заготовку без содержимого. */
export function leaf(a, b) {
  const key = a + '-' + b;
  let L = leaves.get(key);
  if (L) return L;
  const hard = !state.G.one && (a === 1 || (b === state.pages.length && !real(b + 1))),
    n = hard ? 1 : small() ? 7 : 12,
    w = state.G.pw / n,
    el = document.createElement('div');
  el.className = 'leaf' + (hard ? ' hard' : '');
  el.style.cssText = `left:${state.G.one ? 0 : state.G.pw}px;width:${state.G.pw}px;height:${state.G.ph}px`;
  const src = [a, b].map(x => {
      if (real(x)) return paper(x);
      const g = document.createElement('div');
      g.className = 'pg ghost g' + (state.gn = (state.gn + 1) % 3);
      return g;
    }),
    S = [];
  for (let i = 0; i < n; i++) {
    const t = document.createElement('div'),
      sh = [];
    t.className = 'st';
    const W = w + (i < n - 1 ? 1 : 0);
    t.style.width = W + 'px';
    src.forEach((p, f) => {
      const q = document.createElement('div'),
        c = i < n - 1 ? p.cloneNode(true) : p;
      q.className = 'f' + (f ? ' b' : '');
      c.style.transform = `translateX(${-(f ? state.G.pw - i * w - W : i * w)}px) scale(${state.G.k})`;
      q.append(c);
      t.append(q);
      for (const d of [0, 1]) {
        const x = document.createElement('i');
        x.className = 'sh' + (f ? ' b' : '') + (d !== f ? ' r' : '');
        t.append(x);
        sh.push(x);
      }
    });
    el.append(t);
    S.push({ t, sh });
  }
  L = { key, a, b, n, w, el, S, hard, p: -1 };
  leaves.set(key, L);
  el.style.zIndex = -1;
  state.G.el.querySelector('.leafs').append(el);
  bend(L, 0);
  return L;
}

const dark = (a, back) => {
  const r = (a * Math.PI) / 180,
    v = (0.94 * Math.cos(r) + 0.35 * Math.sin(r)) * (back ? -1 : 1);
  return cl((1 - v / 0.94) * 0.5, 0, 0.55);
};

export function bend(L, p) {
  // угол каждой полосы: свободный край опережает корешок в начале и отстает в конце
  if (L.p === p) return;
  L.p = p;
  const A = 180 * p,
    lead = 66 * Math.sin(2 * Math.PI * p),
    bow = 22 * Math.sin(Math.PI * p),
    an = [];
  for (let i = 0; i < L.n; i++) {
    const t = (i + 0.5) / L.n;
    an.push(L.hard ? A : cl(A + lead * (t - 0.5) + bow * (t * t - 0.33), 0, 180));
  }
  let x = 0,
    z = 0;
  L.S.forEach((q, i) => {
    const a = an[i],
      r = (a * Math.PI) / 180,
      a0 = i ? (a + an[i - 1]) / 2 : a,
      a1 = i < L.n - 1 ? (a + an[i + 1]) / 2 : a;
    q.t.style.transform = `translate3d(${x.toFixed(2)}px,0,${z.toFixed(2)}px) rotateY(${(-a).toFixed(2)}deg)`;
    if (a < 100) {
      q.sh[0].style.opacity = dark(a0, 0);
      q.sh[1].style.opacity = dark(a1, 0);
    }
    if (a > 80) {
      q.sh[2].style.opacity = dark(a0, 1);
      q.sh[3].style.opacity = dark(a1, 1);
    }
    x += L.w * Math.cos(r);
    z += L.w * Math.sin(r);
  });
}
