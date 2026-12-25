/* Проверка остатков: запасные детали и вещи помещаются с пропилом, перенос деталей освобождает лист */
import { WC } from '../src/core/calc/index.js';
import { EPS, TRIES, countParts, cross, near, report, sawSheet } from './saw.js';

/* Детали внутри прямоугольника f с пропилом между ними */
function inside(f, put, where) {
  const bad = [];
  put.forEach((a, i) => {
    if (a.x < f.x - EPS || a.y < f.y - EPS || a.x + a.w > f.x + f.w + EPS || a.y + a.h > f.y + f.h + EPS)
      bad.push(where + ': деталь за краем остатка');
    put.slice(i + 1).forEach(b => cross(a, b, WC.KERF) && bad.push(where + ': детали ближе пропила'));
  });
  return bad;
}

let kinds = 0,
  plans = 0;
const bad = [];
/* Плиты на замену: другой лист, рисунок волокон на корпусе, у стеновой панели рисунка нет */
const wood = { name: 'дуб', short: 'дуб', grain: true, L: 2800, W: 2070 },
  plain = { name: 'белый', short: 'белый', grain: false, L: 2750, W: 1830 },
  cases = [1500, 1650, 1800, 1900].flatMap(niche => [
    { niche, plates: {} },
    { niche, plates: { F: plain, B: wood, D: plain } },
  ]);
// составы без ящиков, без дверей, с разным числом ящиков слева и справа
for (const mix of [
  { drawers: [0, 0], walls: 3 },
  { drawers: [0, 0], doors: 0 },
  { drawers: [5, 5], doors: 0 },
  { drawers: [4, 1], walls: 2 },
])
  cases.push({ niche: 1650, plates: {}, mix }, { niche: 1900, plates: { F: plain, B: wood, D: plain }, mix });
for (const { niche, plates, mix } of cases) {
  WC.swap(plates);
  const { rows } = WC.build({ niche, ...mix }),
    sheets = Object.fromEntries(WC.MK.map(k => [k, WC.nest(rows, k, TRIES)]));
  for (const k of WC.MK) {
    sheets[k].forEach(s => bad.push(...sawSheet(s, WC.MAT[k])));
    bad.push(...countParts(rows, k, sheets[k]));
    for (const x of WC.spares(rows, sheets[k], k))
      for (const u of x.uses) {
        const where = `ниша ${niche}, ${k}, лист ${x.i + 1}, ${u.name}`;
        kinds++;
        bad.push(...inside(x.f, u.put, where));
        if (u.put.length !== u.list.reduce((a, p) => a + p.qty, 0)) bad.push(where + ': количество');
        if (WC.MAT[k].grain && u.put.some(q => !u.list.some(p => near(q.w, p.L) && near(q.h, p.W))))
          bad.push(where + ': рисунок');
      }
  }
  for (const r of WC.fewer(rows, sheets).filter(x => x.plan)) {
    plans++;
    const { moved, after } = r.plan,
      left = rows.map(x => ({ ...x, qty: x.qty - moved.filter(q => q.n === x.n).length }));
    if (after.length !== r.n - 1) bad.push(`ниша ${niche}, ${r.k}: лист не освобожден`);
    after.forEach(s => bad.push(...sawSheet(s, WC.MAT[r.k])));
    bad.push(...countParts(left, r.k, after));
    for (const q of moved) {
      const s = sheets[q.k][q.i];
      if (!s.free.some(f => !inside(f, [q], '').length)) bad.push(`ниша ${niche}: №${q.n} не в остатке`);
      if (moved.some(p => p !== q && p.k === q.k && p.i === q.i && cross(p, q, WC.KERF)))
        bad.push(`№${q.n}: пересечение`);
    }
  }
}
WC.swap({});
report('применение остатков и перенос деталей', bad, `вариантов ${kinds}, переносов ${plans}`);
