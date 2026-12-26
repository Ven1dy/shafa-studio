/* Раздел "Закупка": строки с количеством и ценой по умолчанию */
import { WC } from '../../../core/calc/index.js';
import { shopLines } from './jobs.js';
import { priced } from './decor-row.js';

/* T - итоги WC.totals, hard - список фурнитуры */
export function buyList(T, hard) {
  // сколько купить: число после слова "купить", иначе первое число
  const unit = t => (/компл/.test(t) ? 'компл.' : /упаков/.test(t) ? 'упак.' : /туб/.test(t) ? 'туб.' : 'шт.'),
    qty = t => +(/купить (\d+)/.exec(t) || /(\d+) упаков/.exec(t) || /^(\d+)/.exec(t) || [0, 1])[1],
    c = T.cuts;
  return [
    ...c.map(x => ({
      id: 'mat-' + x.k,
      g: 'Плиты',
      n: WC.MAT[x.k].name,
      w: `${WC.MAT[x.k].L} x ${WC.MAT[x.k].W} мм, ${WC.MAT[x.k].use}${x.own ? `. Своих обрезков в раскрое: ${x.own}` : ''}`,
      q: x.sheets, // покупные листы, без своих обрезков
      u: 'лист',
    })),
    ...T.edges.map(e => ({ id: 'edge-' + e.k, g: 'Кромка', n: e.name, w: 'с запасом 10 %', q: e.buy, u: 'м' })),
    ...hard.map(h => ({
      id: 'hw-' + h[3],
      g: 'Фурнитура и крепеж',
      n: h[0],
      w: h[2],
      q: qty(h[1]),
      u: unit(h[1]),
    })),
    ...shopLines(T),
  ].map(priced);
}
