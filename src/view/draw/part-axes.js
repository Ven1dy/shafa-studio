/* Карта отверстий: координаты отверстий на осях длины и ширины */
import { f1 } from '../../base/lib/format.js';

/* Подписи значений vals вдоль оси длиной len. Соседние раздвигаются на шаг st, вышедшие за конец оси сдвигаются назад */
function axis(F, vals, len, put) {
  const a = [...new Set(vals)].sort((x, y) => x - y),
    st = F * 0.92;
  let last = -1e9;
  const pos = a.map(x => (last = Math.max(x, last + st)));
  let over = pos.length ? pos[pos.length - 1] - Math.max(len, a[a.length - 1]) : 0;
  if (over > 0)
    for (let i = pos.length - 1, lim = Math.max(len, a[a.length - 1]); i >= 0; i--) {
      pos[i] = Math.min(pos[i], lim);
      lim = pos[i] - st;
    }
  return a.map((x, i) => put(x, pos[i])).join('');
}

/* Координаты отверстий hs: по длине - под деталью, по ширине - справа. Координаты 0 и полный размер детали не подписываются */
export function axes(hs, { L, W, F, pad, face }) {
  const uu = hs
      .map(q => (face === 2 ? L - q.u : q.u))
      .filter(u => u > 0 && u < L)
      .map(u => Math.round(u * 10) / 10),
    vv = hs.map(q => q.v).filter(x => x > 0 && x < W);
  const y0 = pad + W,
    x0 = pad + L;
  let h = axis(
    F,
    uu,
    L,
    (x, p) =>
      `<path d="M${pad + x} ${y0 + F * 0.3}V${y0 + F * 0.7}L${pad + p} ${y0 + F * 1.3}" fill="none" stroke="var(--mut)" stroke-width="${F * 0.06}"/><text transform="translate(${pad + p} ${y0 + F * 1.5}) rotate(-90)" font-size="${F * 0.84}" fill="var(--ink)" text-anchor="end" dominant-baseline="central">${f1(x)}</text>`,
  );
  h += axis(
    F,
    vv,
    W,
    (y, p) =>
      `<path d="M${x0 + F * 0.3} ${pad + W - y}H${x0 + F * 0.7}L${x0 + F * 1.3} ${pad + W - p}" fill="none" stroke="var(--mut)" stroke-width="${F * 0.06}"/><text x="${x0 + F * 1.5}" y="${pad + W - p}" font-size="${F * 0.84}" fill="var(--ink)" dominant-baseline="central">${f1(y)}</text>`,
  );
  return h;
}
