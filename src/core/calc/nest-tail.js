/* Последний лист: детали сдвигаются к одному краю, первый рез отделяет цельный остаток */
import { KERF } from './constants.js';
import { order, pack } from './nest-pack.js';

const JIT = 0.5; // доля случайного отклонения порядка деталей

const area = f => f.w * f.h;
export const usable = f => f.w > 250 && f.h > 250;

/* Площадь самого крупного пригодного остатка листа */
export const biggest = s => s.free.reduce((a, f) => (usable(f) && area(f) > a ? area(f) : a), 0);

/* Полоса вдоль одного края: ширина уменьшается, пока детали помещаются */
function strip(items, grain, F, v, tries, rnd) {
  const side = v ? 'w' : 'h',
    at = v ? 'x' : 'y';
  let best = null,
    size = F[side];
  for (let t = 0; t < tries; t++) {
    const each = t >= 12 && t & 1, // нечетные варианты случайны полностью: порядок одинаковых деталей, место, направление
      ord = order(items, (t >> 1) % 4, t < 12 ? 0 : JIT, rnd, each),
      split = each ? 3 : (t >> 3) % 3;
    let s;
    while ((s = pack(ord, grain, split, { ...F, [side]: size }, 1, each ? rnd : null))) {
      const end = Math.max(...s[0].put.map(q => q[at] + q[side])) - F[at];
      best = { s: s[0], size };
      if (size - end < 1) {
        size = end - 1;
        break;
      }
      size = end;
    }
  }
  return best;
}

/* Лист с теми же деталями и наибольшим остатком, null - остаток не вырос */
export function tail(items, grain, F, tries, rnd) {
  let top = null;
  for (const v of [0, 1]) {
    const b = strip(items, grain, F, v, tries, rnd);
    if (!b) continue;
    const { s, size } = b,
      rest = (v ? F.w : F.h) - size;
    if (rest > 0.05) {
      s.cuts.unshift(v ? { x: F.x + size, y: F.y, len: F.h, v: 1 } : { x: F.x, y: F.y + size, len: F.w, v: 0 });
      s.put.forEach(q => q.done++);
      if (rest > KERF)
        s.free.push(
          v
            ? { x: F.x + size + KERF, y: F.y, w: rest - KERF, h: F.h }
            : { x: F.x, y: F.y + size + KERF, w: F.w, h: rest - KERF },
        );
    }
    if (!top || biggest(s) > biggest(top)) top = s;
  }
  return top;
}
