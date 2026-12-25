/* Проверка: отверстия не пересекаются и не попадают в вырезы */
import { T } from './constants.js';

/* Пересечения отверстий внутри детали и отверстия в вырезах */
export function checkHoles(parts, errs) {
  // пересечения отверстий внутри детали
  const seg = h =>
    h.f
      ? { a: [h.u, h.v, h.f === 1 ? 0 : T], b: [h.u, h.v, h.f === 1 ? h.t : T - h.t] }
      : (() => {
          const s = { u0: [1, 0], u1: [-1, 0], v0: [0, 1], v1: [0, -1] }[h.side];
          return { a: [h.u, h.v, 9], b: [h.u + s[0] * h.t, h.v + s[1] * h.t, 9] };
        })();
  // просвет между габаритами отверстий по любой оси не меньше суммы радиусов: пересечения нет
  const apart = (a, b, r) =>
    [0, 1, 2].some(
      c =>
        Math.max(
          Math.min(a.a[c], a.b[c]) - Math.max(b.a[c], b.b[c]),
          Math.min(b.a[c], b.b[c]) - Math.max(a.a[c], a.b[c]),
        ) >= r,
    );
  for (const q of parts) {
    const segs = q.holes.map(seg);
    for (let i = 0; i < q.holes.length; i++)
      for (let j = i + 1; j < q.holes.length; j++) {
        const a = q.holes[i],
          b = q.holes[j],
          sa = segs[i],
          sb = segs[j];
        if (apart(sa, sb, (a.d + b.d) / 2)) continue;
        let best = 1e9;
        for (let k = 0; k <= 20; k++)
          for (let l = 0; l <= 20; l++) {
            let s = 0;
            for (let c = 0; c < 3; c++)
              s += (sa.a[c] + ((sa.b[c] - sa.a[c]) * k) / 20 - sb.a[c] - ((sb.b[c] - sb.a[c]) * l) / 20) ** 2;
            if (s < best) best = s;
          }
        const pair = [a.kind, b.kind].sort().join();
        if (Math.sqrt(best) < (a.d + b.d) / 2 && pair !== 'ee,eh')
          errs.push(`${q.name}: пересечение ${pair} (${a.u};${a.v}) и (${b.u};${b.v})`);
      }
  }
  for (const q of parts)
    for (const c of q.cutouts)
      for (const h of q.holes)
        if (h.u + h.d / 2 > c.u && h.u - h.d / 2 < c.u + c.w && h.v + h.d / 2 > c.v && h.v - h.d / 2 < c.v + c.h)
          errs.push(`${q.name}: отверстие в вырезе`);
}
