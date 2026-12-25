/* Коробки детали с учетом вырезов */
import { r1 } from '../../base/lib/format.js';

/* Коробки детали: без вырезов одна, с вырезами вдоль длины - полоса на всю длину и куски между вырезами */
export function boxes(q) {
  if (!q.cutouts || !q.cutouts.length) return [q.box.slice()];
  const A = { x: 0, y: 1, d: 2 },
    a = A[q.ax[0]],
    w = A[q.ax[1]],
    c = q.cutouts.slice().sort((p, r) => p.u - r.u),
    low = c[0].v < 1,
    h = c[0].h,
    out = [];
  const put = (u, l, v, t) => {
    if (l < 0.05) return;
    const b = q.box.slice();
    b[a] += u;
    b[a + 3] = l;
    b[w] += v;
    b[w + 3] = t;
    out.push(b.map(r1));
  };
  put(0, q.L, low ? h : 0, q.Wd - h);
  let u = 0;
  for (const k of c) {
    put(u, k.u - u, low ? 0 : q.Wd - h, h);
    u = k.u + k.w;
  }
  put(u, q.L - u, low ? 0 : q.Wd - h, h);
  return out;
}
