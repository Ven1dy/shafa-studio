/* Стоимость варианта плиты и разница двух вариантов. Без обращения к странице */

const PARTS = ['plates', 'edge', 'cut'];

/* sheets - раскрой от WC.nest, sheet - цена листа, edges - [{ m, p }] метры и цена кромки, cut - цена метра реза.
   Нулевая цена означает "неизвестна", тогда сумма равна null. cut === undefined: распил не оплачивается */
export function variantCost({ sheets, sheet, edges, cut }) {
  const len = sheets.reduce((a, s) => a + s.len, 0),
    n = sheets.filter(s => !s.piece).length; // свои обрезки не покупаются
  return {
    n,
    len,
    plates: sheet ? sheet * n : null,
    edge: edges.every(e => e.p) ? edges.reduce((a, e) => a + e.m * e.p, 0) : null,
    cut: cut === undefined ? 0 : cut ? cut * len : null,
  };
}

/* Разница b - a по статьям. gaps - статьи, у которых цена неизвестна хотя бы с одной стороны, в sum они не входят */
export function costDiff(a, b) {
  const d = { sum: 0, gaps: [] };
  for (const k of PARTS) {
    d[k] = a[k] === null || b[k] === null ? null : b[k] - a[k];
    if (d[k] === null) d.gaps.push(k);
    else d.sum += d[k];
  }
  return d;
}
