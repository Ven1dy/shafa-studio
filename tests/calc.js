/* Проверка расчета для ниш 1600, 1650 и 1700 мм. Перезаписывает exports/model.json. Код выхода 1, если есть ошибки */
import fs from 'node:fs';
import { WC } from '../src/core/calc/index.js';

const DEEP_MIN = 0.05; // касание деталей без пересечения, мм
let failed = 0;

function report(name, bad, extra = '') {
  failed += bad.length;
  console.log(`${bad.length ? 'ОШИБКА' : 'верно'}  ${name}${extra ? ': ' + extra : ''}`);
  bad.slice(0, 12).forEach(x => console.log('        ' + x));
}

/* Глубина пересечения двух коробок [x, y, d, w, h, t] по каждой оси */
const overlap = (a, b) => [0, 1, 2].map(k => Math.min(a[k] + a[k + 3], b[k] + b[k + 3]) - Math.max(a[k], b[k]));

/* Детали на листе не пересекаются, не выходят за обрезку, рез не проходит через деталь */
function checkSheets(sheets) {
  const bad = [];
  let count = 0;
  for (const k of WC.MK)
    sheets[k].forEach((s, n) => {
      const m = WC.MAT[k],
        where = `${k}, лист ${n + 1}, деталь `;
      s.put.forEach((a, i) => {
        count++;
        if (a.x < 9.99 || a.y < 9.99 || a.x + a.w > m.L - 9.99 || a.y + a.h > m.W - 9.99)
          bad.push(where + a.n + ': за краем');
        s.put.slice(i + 1).forEach(c => {
          if (a.x < c.x + c.w + 3.99 && c.x < a.x + a.w + 3.99 && a.y < c.y + c.h + 3.99 && c.y < a.y + a.h + 3.99)
            bad.push(where + a.n + ' и ' + c.n + ': меньше пропила 4 мм');
        });
        for (const c of s.cuts) {
          const x2 = c.x + (c.v ? 4 : c.len),
            y2 = c.y + (c.v ? c.len : 4);
          if (!c.trim && c.x < a.x + a.w - 0.02 && x2 > a.x + 0.02 && c.y < a.y + a.h - 0.02 && y2 > a.y + 0.02)
            bad.push(where + a.n + ': рез через деталь');
        }
      });
    });
  report('раскрой', bad, `деталей ${count}`);
}

/* Попарные пересечения. list: [{ name, box }] */
function crossings(list) {
  const bad = [];
  list.forEach((a, i) =>
    list.slice(i + 1).forEach(b => {
      const o = overlap(a.box, b.box);
      if (o.every(v => v > DEEP_MIN)) bad.push(`${a.name} / ${b.name} ${o.map(v => v.toFixed(1))}`);
    }),
  );
  return bad;
}

/* model.json: повтор id, пересечения, границы ниши, объем коробок равен объему детали за вычетом вырезов */
function checkJson(b, J) {
  const bad = [],
    boxes = J.parts.flatMap(p => p.boxes.map(box => ({ p, name: p.name, box })));
  if (new Set(J.parts.map(p => p.id)).size !== J.parts.length) bad.push('id повторяются');
  bad.push(...crossings(boxes));
  for (const { name, box: x } of boxes) {
    if (x.some(v => !Number.isFinite(v)) || x.slice(3).some(v => v <= 0) || x[1] < 0 || x[2] < -0.01)
      bad.push('граница ' + name);
    if (x[2] < WC.DEEP && (x[0] < 0 || x[0] + x[3] > 1650)) bad.push('шире ниши ' + name);
  }
  for (const q of b.parts) {
    const have = WC.boxes(q).reduce((a, x) => a + x[3] * x[4] * x[5], 0),
      want = q.box[3] * q.box[4] * q.box[5] - q.cutouts.reduce((a, c) => a + c.w * c.h * 18, 0);
    if (Math.abs(have - want) > 1) bad.push('объем ' + q.name);
  }
  const mats = {};
  J.parts.forEach(p => (mats[p.material] = (mats[p.material] || 0) + 1));
  report('model.json', bad, `деталей ${J.parts.length} ${JSON.stringify(mats)}`);
}

for (const niche of [1650, 1600, 1700]) {
  const b = WC.build({ niche });
  report(`ниша ${niche}`, [...new Set(b.errs)], `деталей ${b.parts.length}, исполнений ${b.variants.length}`);
}

const b = WC.build({}),
  J = WC.json(b);
checkSheets(Object.fromEntries(WC.MK.map(k => [k, WC.nest(b.rows, k, 400)])));
report('детали в сборе', crossings(b.parts));
checkJson(b, J);
fs.writeFileSync(
  'exports/model.json',
  '{"units":"mm","parts":[\n' + J.parts.map(p => JSON.stringify(p)).join(',\n') + '\n]}\n',
);
process.exitCode = failed ? 1 : 0;
