/* Порядок резов для пилы: какая деталь отделяется каждым резом */
import { WC } from '../../core/calc/index.js';

const K = WC.KERF;
const r0 = v => Math.round(v * 10) / 10;

/* Какую заготовку делит каждый рез и сколько выставить на упоре. Пропил идет сразу за размером, у обрезки левого и верхнего края перед ним. */
export function plan(s, k) {
  const m = WC.size(s, k);
  let R = [{ x: 0, y: 0, w: m.L, h: m.W }];
  const out = [];
  s.cuts.forEach((c, i) => {
    const pos = c.v ? c.x : c.y,
      e = 0.06,
      near = c.trim && pos < 50,
      j = R.findIndex(r =>
        c.v
          ? pos > r.x + e && pos < r.x + r.w + e && c.y > r.y - e - WC.TRIM - 1 && c.y < r.y + r.h
          : pos > r.y + e && pos < r.y + r.h + e && c.x > r.x - e - WC.TRIM - 1 && c.x < r.x + r.w,
      );
    if (j < 0) {
      out.push(null);
      return;
    }
    const r = R[j],
      a = c.v ? { x: r.x, y: r.y, w: pos - r.x, h: r.h } : { x: r.x, y: r.y, w: r.w, h: pos - r.y },
      g = near ? 0 : K,
      d = c.v
        ? { x: pos + g, y: r.y, w: r.x + r.w - pos - g, h: r.h }
        : { x: r.x, y: pos + g, w: r.w, h: r.y + r.h - pos - g };
    R.splice(j, 1, ...(c.trim ? [near ? d : a] : [a, d].filter(q => q.w > 0.5 && q.h > 0.5)));
    out.push({
      r,
      size: r0(near ? pos - (c.v ? r.x : r.y) : c.trim ? (c.v ? r.x + r.w : r.y + r.h) - pos : c.v ? a.w : a.h),
      free: s.put.filter(q => q.done === i + 1),
    });
  });
  return out;
}
