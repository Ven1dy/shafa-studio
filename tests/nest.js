/* Проверка раскроя: резы насквозь, детали без пересечений, число листов не больше прежнего, повтор результата */
import { WC } from '../src/core/calc/index.js';
import { TRIES, countParts, report, sawSheet } from './saw.js';

/* Число листов F B D H у алгоритма из тега basis, ниши 1500 ... 1900 с шагом 50. При смене размеров модели обновить */
const BASIS = {
  2500: '1311 1311 1311 1311 1311 2311 2311 2311 2311',
  2600: '1311 1311 1311 1311 2311 2311 2311 2311 2311',
  2697: '1311 1311 1311 1311 1311 2311 2311 2311 2311',
  2780: '1311 1311 1311 1311 1311 2311 2311 2311 2311',
};

const big = s => (s.rest[0] ? s.rest[0].w * s.rest[0].h : 0);
const layout = l => JSON.stringify(l);

for (const H of Object.keys(BASIS)) {
  const bad = [];
  let fewer = 0,
    grew = 0,
    total = 0;
  BASIS[H].split(' ').forEach((row, i) => {
    const niche = 1500 + 50 * i,
      { rows } = WC.build({ niche, H: +H });
    WC.MK.forEach((k, j) => {
      const sheets = WC.nest(rows, k, TRIES),
        first = WC.nestFirst(rows, k, TRIES),
        say = t => bad.push(`ниша ${niche}, ${k}: ${t}`);
      sheets.forEach((s, n) => sawSheet(s, WC.MAT[k]).forEach(t => say(`лист ${n + 1}, ${t}`)));
      countParts(rows, k, sheets).forEach(say);
      if (first.length !== +row[j]) say(`прежний раскрой ${first.length} листов, в basis ${row[j]}`);
      if (sheets.length > +row[j]) say(`листов ${sheets.length}, было ${row[j]}`);
      if (sheets.length < Math.ceil(WC.need(rows, k) - 1e-9)) say('листов меньше, чем допускает площадь');
      if (layout(sheets) !== layout(WC.nest(rows, k, TRIES))) say('повторный расчет дал другой раскрой');
      if (sheets.length < +row[j]) fewer++;
      else {
        const a = big(sheets[sheets.length - 1]),
          z = big(first[first.length - 1]);
        if (a < z - WC.MAT[k].L * WC.MAT[k].W * 0.01) say('остаток последнего листа меньше прежнего');
        grew += (a - z) / 1e6;
        total++;
      }
    });
  });
  report(
    `раскрой, верх ${H}`,
    bad,
    `листов меньше в ${fewer} случаях, остаток в среднем +${(grew / total).toFixed(2)} м2`,
  );
}

/* Прежняя раскладка воспроизводится точно: по ней найдены отметки распиленных листов. Сумма получена в теге basis */
const sample = [
  [1, 2093.2, 397.6, 2],
  [2, 553.2, 387.6, 10],
  [3, 474, 139.6, 20],
  [4, 350, 139.6, 20],
  [5, 474, 314, 10],
  [6, 1647.2, 527.6, 1],
].map(([n, cL, cW, qty]) => ({ n, cL, cW, qty, mat: 'B' }));
let sum = 7;
for (const c of layout(WC.nestFirst(sample, 'B', TRIES).map(s => s.put))) sum = (sum * 31 + c.charCodeAt(0)) >>> 0;
report('прежняя раскладка', sum === 3857539757 ? [] : [`сумма ${sum}`]);
