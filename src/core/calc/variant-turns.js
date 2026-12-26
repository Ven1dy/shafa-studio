/* Положения детали при сверлении: развороты и переворот без отражения */
import { r1 } from '../../base/lib/format.js';

/* Торец после разворота по длине и по ширине */
const SWAP_U = { u0: 'u1', u1: 'u0' },
  SWAP_V = { v0: 'v1', v1: 'v0' };

/* Карта отверстий, вырезы и кромка детали q: fu - развернута по длине, fv - по ширине, ff - другой пластью вверх */
function turn(q, L, W, [fu, fv, ff]) {
  const hs = q.holes.map(h =>
    Object.assign({}, h, {
      u: r1(fu ? L - h.u : h.u),
      v: r1(fv ? W - h.v : h.v),
      f: h.f && ff ? 3 - h.f : h.f,
      side: h.side && ((fu && SWAP_U[h.side]) || (fv && SWAP_V[h.side]) || h.side),
    }),
  );
  hs.forEach(h => {
    if (h.thru) h.f = 1;
  });
  const cs = q.cutouts
    .map(c => Object.assign({}, c, { u: r1(fu ? L - c.u - c.w : c.u), v: r1(fv ? W - c.v - c.h : c.v) }))
    .sort((a, b) => a.u - b.u);
  const dirs = [fu ? -1 : 1, fv ? -1 : 1];
  const e = [q.e0 ? q.e[1] : q.e[0], q.e0 ? q.e[0] : q.e[1], q.e[2], q.e[3]]; // v0, v1, u0, u1
  const E = [fv ? e[1] : e[0], fv ? e[0] : e[1], fu ? e[3] : e[2], fu ? e[2] : e[3]];
  hs.sort(
    (a, b) =>
      a.f - b.f || (a.side || '').localeCompare(b.side || '') || a.u - b.u || a.v - b.v || a.kind.localeCompare(b.kind),
  );
  return {
    hs,
    cs,
    E,
    dirs,
    key: JSON.stringify([hs.map(h => [h.kind, h.f, h.side, h.u, h.v]), cs, E]),
    one: hs.filter(h => h.f === 1).length,
  };
}

/* Четыре положения детали q с длиной L и шириной W, первое - с наибольшим числом отверстий на пласти 1 */
export function turns(q, L, W) {
  return [
    [0, 0, 0],
    [1, 1, 0],
    [0, 1, 1],
    [1, 0, 1],
  ]
    .map(flips => turn(q, L, W, flips))
    .sort((a, b) => b.one - a.one || (a.key < b.key ? -1 : 1));
}
