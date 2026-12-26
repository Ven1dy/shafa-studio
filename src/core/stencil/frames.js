/* Шаблоны отверстий: координаты группы от кромки или угла детали */
import { r1 } from '../../base/lib/format.js';

/* Кромка кладется вниз листа: a - вдоль нее вправо, n - от нее вглубь детали. Это поворот без отражения.
   next - кромка, которая вместе с этой образует угол a = 0 */
export const SIDES = {
  bottom: { next: 'left', to: (v, x, y) => [x, y], len: v => v.L, axis: 0 },
  right: { next: 'bottom', to: (v, x, y) => [y, v.L - x], len: v => v.W, axis: 1 },
  top: { next: 'right', to: (v, x, y) => [v.L - x, v.W - y], len: v => v.L, axis: 0 },
  left: { next: 'top', to: (v, x, y) => [v.W - y, x], len: v => v.W, axis: 1 },
};

/* Группа в координатах кромки. У шаблона для кромки a отсчитывается от линии разметки, ее место на детали - at,
   как на карте: от левого или нижнего края */
export function place(v, side, group, corner) {
  const s = SIDES[side],
    pts = group.map(h => {
      const [a, n] = s.to(v, h.x, h.y);
      return { h, a, n };
    }),
    main = pts.filter(p => p.h.kind === 'hc'),
    of = (main.length ? main : pts).map(p => p.a),
    ref = corner ? 0 : r1((Math.min(...of) + Math.max(...of)) / 2),
    holes = pts
      .map(({ h, a, n }) => ({ kind: h.kind, d: h.d, t: h.t, thru: h.thru, a: r1(a - ref), n: r1(n) }))
      .sort((p, q) => p.n - q.n || p.a - q.a);
  return {
    side,
    corner,
    group,
    holes,
    at: corner ? null : r1(side === 'top' || side === 'left' ? s.len(v) - ref : ref),
    key: (corner ? 'corner ' : 'edge ') + holes.map(h => [h.kind, h.a, h.n].join()).join(' '),
  };
}

/* Та же группа в зеркале: у кромки меняется знак a, у угла меняются местами a и n */
export const mirrorKey = t =>
  (t.corner ? 'corner ' : 'edge ') +
  t.holes
    .map(h => (t.corner ? { ...h, a: h.n, n: h.a } : { ...h, a: r1(-h.a) }))
    .sort((p, q) => p.n - q.n || p.a - q.a)
    .map(h => [h.kind, h.a, h.n].join())
    .join(' ');
