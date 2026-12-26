/* Отверстия исполнения: координаты и сторона, как в таблице и на чертеже */
import { r1 } from '../../base/lib/format.js';

/* Торец: название и номер подписи в v.lab */
const SIDE = {
  u0: ['левый торец', 0],
  u1: ['правый торец', 1],
  v0: ['нижний торец', 2],
  v1: ['верхний торец', 3],
};

export const where = (v, h) =>
  h.f
    ? h.thru
      ? 'насквозь'
      : h.f === 1
        ? 'лицо'
        : 'оборот'
    : (s => s[0] + (v.lab[s[1]] ? ` (${v.lab[s[1]]})` : ''))(SIDE[h.side]);

/* От левого нижнего угла показанной стороны: оборот перевернут слева направо */
export const xy = (v, h) => [h.f === 2 ? r1(v.L - h.u) : h.u, h.v];

export function groups(v) {
  const g = {};
  v.holes.forEach(h => {
    const k = h.kind + (h.f || h.side);
    (g[k] = g[k] || { h, l: [] }).l.push(xy(v, h));
  });
  return Object.values(g).sort((a, c) => (a.h.f || 9) - (c.h.f || 9));
}
