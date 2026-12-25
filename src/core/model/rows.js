/* Сборка строк деталировки: одинаковые детали в одну строку */
import { r1 } from '../../base/lib/format.js';
import { EDGE } from './materials.js';

/* Одинаковые детали в одну строку */
export function listRows(parts) {
  // --- деталировка: одинаковые детали в строку
  const rows = [],
    idx = {};
  for (const q of parts) {
    if (!(q.code in idx)) {
      idx[q.code] = rows.length;
      const t = q.e.map(k => EDGE[k].t);
      rows.push({
        n: rows.length + 1,
        code: q.code,
        name: q.name,
        mat: q.mat,
        L: r1(q.L),
        W: r1(q.Wd),
        qty: 0,
        e: q.e,
        note: q.note,
        cL: r1(q.L - t[2] - t[3]),
        cW: r1(q.Wd - t[0] - t[1]),
      });
    }
    rows[idx[q.code]].qty++;
    q.n = rows[idx[q.code]].n;
  }
  return rows;
}
