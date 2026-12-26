/* Чертеж листа раскроя */
import { WC } from '../../core/calc/index.js';
import { fill, ink } from './colors.js';
import { f1 } from '../../base/lib/format.js';

/* Лист. o.cuts: сколько резов сделано; o.order: показать номера; o.under: контуры под деталями и резами */
export function sheet(s, k, o) {
  o = o || {};
  const m = WC.size(s, k),
    n = o.cuts === undefined ? 1e9 : o.cuts;
  let h = `<rect class="raw" width="${m.L}" height="${m.W}" fill="${o.cuts === undefined ? 'var(--wall)' : fill(k)}"/>${o.under || ''}`;
  s.put.forEach((q, i) => {
    const v = q.h > q.w,
      a = Math.min(q.w, q.h),
      l = Math.max(q.w, q.h),
      t = `№${q.n}  ${f1(l)} x ${f1(a)}`,
      fs = Math.min(58, a * 0.6, l / (t.length * 0.58)),
      cx = q.x + q.w / 2,
      cy = q.y + q.h / 2;
    h += `<g data-n="${q.n}" data-i="${i}"${q.done > n ? ' opacity="0"' : ''}><rect x="${q.x}" y="${q.y}" width="${q.w}" height="${q.h}" fill="${fill(k)}" stroke="${o.hot === q.n ? '#c4142b' : '#241a15'}" stroke-width="${o.hot === q.n ? 16 : 4}"/><text x="${cx}" y="${cy}" font-size="${fs}" fill="${ink(k)}" text-anchor="middle" dominant-baseline="central"${v ? ` transform="rotate(-90 ${cx} ${cy})"` : ''}>${t}</text></g>`;
  });
  if (o.order)
    s.cuts.forEach((c, i) => {
      if (c.trim) return;
      const x2 = c.x + (c.v ? 0 : c.len),
        y2 = c.y + (c.v ? c.len : 0),
        p = 26 + ((i * 37) % 60),
        // без обрезки края рез проходит у края обрезка, номер сдвигается внутрь чертежа
        inner = (v, max) => (s.piece ? Math.max(24, Math.min(max - 24, v)) : v),
        bx = inner(c.v ? c.x : c.x + Math.min(c.len / 2, p + 30), m.L),
        by = inner(c.v ? c.y + Math.min(c.len / 2, p + 30) : c.y, m.W);
      h += `<path d="M${c.x} ${c.y}L${x2} ${y2}" stroke="var(--red)" stroke-width="5" pointer-events="none"/><circle cx="${bx}" cy="${by}" r="26" fill="var(--bg)" stroke="var(--red)" stroke-width="4" pointer-events="none"/><text x="${bx}" y="${by}" font-size="30" fill="var(--ink)" text-anchor="middle" dominant-baseline="central" pointer-events="none">${i + 1}</text>`;
    });
  return h;
}
