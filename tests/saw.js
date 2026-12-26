/* Общее для проверок раскроя: повтор резов, количество деталей, вывод результата */
import { WC } from '../src/core/calc/index.js';

export const TRIES = 260; // как на странице, portal/keep.js
export const EPS = 0.06; // детали и остатки сравниваются с этой точностью, мм

export function report(name, bad, extra = '') {
  if (bad.length) process.exitCode = 1;
  console.log(`${bad.length ? 'ОШИБКА' : 'верно'}  ${name}${extra ? ': ' + extra : ''}`);
  bad.slice(0, 12).forEach(x => console.log('        ' + x));
}

export const near = (a, b) => Math.abs(a - b) < EPS;
const same = (a, b) => near(a.x, b.x) && near(a.y, b.y) && near(a.w, b.w) && near(a.h, b.h);
export const cross = (a, b, gap) =>
  a.x < b.x + b.w + gap - EPS &&
  b.x < a.x + a.w + gap - EPS &&
  a.y < b.y + b.h + gap - EPS &&
  b.y < a.y + a.h + gap - EPS;

/* Повторяет резы по порядку: каждый рез проходит целиком через один кусок. Деталь к резу done отделена, остатки равны free.
   trim - обрезка края, 0 у обрезка с чистой кромкой */
export function sawSheet(s, m, trim = WC.TRIM) {
  const bad = [],
    first = trim ? 4 : 0;
  let list = [{ x: trim, y: trim, w: m.L - 2 * trim, h: m.W - 2 * trim }];
  const ready = n =>
    s.put
      .filter(q => q.done === n)
      .forEach(q => list.some(r => same(r, q)) || bad.push(`№${q.n} не отделена резом ${n}`));
  if (s.cuts.slice(0, first).some(c => !c.trim) || s.cuts.slice(first).some(c => c.trim))
    bad.push('обрезка края не первая');
  ready(first);
  s.cuts.slice(first).forEach((c, i) => {
    const r = list.find(p =>
      c.v
        ? near(p.y, c.y) && near(p.h, c.len) && c.x > p.x && c.x < p.x + p.w
        : near(p.x, c.x) && near(p.w, c.len) && c.y > p.y && c.y < p.y + p.h,
    );
    if (!r) return bad.push(`рез ${i + first + 1} не проходит насквозь`);
    const a = c.v ? c.x - r.x : c.y - r.y,
      z = (c.v ? r.w : r.h) - a - WC.KERF;
    list = list.filter(p => p !== r);
    list.push(c.v ? { ...r, w: a } : { ...r, h: a });
    if (z > 0) list.push(c.v ? { ...r, x: c.x + WC.KERF, w: z } : { ...r, y: c.y + WC.KERF, h: z });
    ready(i + first + 1);
  });
  const wide = f => f.w > EPS && f.h > EPS, // полоса нулевой ширины появляется от округления
    rest = list.filter(r => wide(r) && !s.put.some(q => same(r, q))),
    free = s.free.filter(wide);
  if (rest.length !== free.length || rest.some(r => !free.some(f => same(r, f)))) bad.push('free не равен остаткам');
  if (s.put.some(q => q.done > s.cuts.length)) bad.push('done больше числа резов');
  s.put.forEach((a, i) =>
    s.put.slice(i + 1).forEach(b => cross(a, b, WC.KERF) && bad.push(`№${a.n} и №${b.n} ближе пропила`)),
  );
  if (
    !near(
      s.len * 1000,
      s.cuts.reduce((a, c) => a + c.len, 0),
    )
  )
    bad.push('len не равна сумме резов');
  if (!near(s.used, s.put.reduce((a, q) => a + q.w * q.h, 0) / (m.L * m.W))) bad.push('used неверно');
  return bad;
}

/* Каждая деталь на листах столько раз, сколько в деталировке, размер совпадает, направление рисунка сохранено */
export function countParts(rows, k, sheets) {
  const all = sheets.flatMap(s => s.put);
  return rows
    .filter(r => r.mat === k)
    .filter(r => {
      const own = all.filter(q => q.n === r.n),
        fit = q => (near(q.w, r.cL) && near(q.h, r.cW)) || (!WC.MAT[k].grain && near(q.w, r.cW) && near(q.h, r.cL));
      return own.length !== r.qty || !own.every(fit);
    })
    .map(r => `№${r.n}: количество или размер`);
}
