/* Строки деталировки и привязка деталей к ним */
import { r1 } from '../../base/lib/format.js';
import { WM } from '../model/index.js';

/* Строки деталировки: номера, количество, пильные размеры */
export function listRows(parts, sideOf) {
  // строки деталировки
  const rows = [],
    idx = {};
  parts.forEach((q, i) => {
    q.id = i;
    if (!(q.code in idx)) {
      idx[q.code] = rows.length;
      const t = q.e.map(k => WM.EDGE[k].t);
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
    const s = sideOf(q);
    q.side = s;
    q.e0 =
      { st: 1 - s, nak: 1 - s, mt: 1 - s, sh: 1 - s, sn: 1 - s, ds: 1, dp: 1, nds: 1, ndp: 1, nt: 1, nb: 1 }[q.code] ||
      0; // сторона первой кромки: 1 = дальняя по ширине
  });
  return rows;
}
