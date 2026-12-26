/* Свои обрезки: что они дают в раскрое и в смете */
import { MK } from '../../../core/calc/constants.js';
import { WC } from '../../../core/calc/index.js';
import { nf } from '../../../base/lib/format.js';
import { isFirst, plain } from '../keep.js';
import { sw } from '../links/route.js';
import { state } from '../state.js';
import { buyList } from '../tabs/buy-list.js';
import { mon, price } from '../tabs/buy.js';
import { decor } from '../tabs/decor-list.js';
import { swatch } from '../tabs/decor-look.js';
import { ownList, piecesOf } from './list.js';

const idOf = k => WC.MAT[k].decor?.id || '';
const usedIn = k => WC.ownOnes(state.sheets[k]);
const square = l => nf(WC.OWN.lastRest(l) / 1e6, 2);

/* Один материал: чем раскрой с обрезками отличается от раскроя без них */
function material(k) {
  const now = state.sheets[k],
    was = plain(k),
    n = WC.bought(now).length,
    name = WC.MAT[k].short;
  if (isFirst(k))
    return `${name}: показан прежний раскрой, потому что по нему уже отмечен распиленный лист. Обрезки в нем не учтены.`;
  if (!usedIn(k).length)
    return piecesOf(k, idOf(k)).some(p => WC.OWN.useful(state.b.rows, k, p, WC.MAT[k].grain))
      ? `${name}: обрезки не уменьшают ни число листов, ни занятую на них площадь. Раскрой построен без обрезков.`
      : `${name}: на обрезки не помещается ни одна деталь. Раскрой построен без обрезков.`;
  if (n < was.length) return `${name}: листов ${n} вместо ${was.length}.`;
  const before = WC.OWN.lastRest(was) ? `вместо ${square(was)} м²` : '(без обрезков остатка крупнее 250 x 250 мм нет)';
  return `${name}: листов столько же, ${n}. Крупный остаток последнего листа ${square(now)} м² ${before}.`;
}

const bill = T => buyList(T, state.HARD).reduce((a, x) => a + price(x) * x.q, 0);
let memo = {}; // итоги раскроя без обрезков, пока не изменились state.sheets

/* Разница по смете: листы и распил. Количество и цены те же, что в разделе "Закупка" */
function money() {
  if (memo.sheets !== state.sheets) {
    const without = Object.fromEntries(MK.map(k => [k, usedIn(k).length ? plain(k) : state.sheets[k]]));
    memo = { sheets: state.sheets, T: WC.totals(state.b, without) };
  }
  const list = buyList(state.T, state.HARD),
    lost = MK.filter((k, i) => state.T.cuts[i].sheets < memo.T.cuts[i].sheets && !price(list[i])),
    v = Math.round(bill(memo.T) - bill(state.T));
  return [
    v > 0
      ? `Экономия по смете ${mon(v)}.`
      : v < 0
        ? `Смета больше на ${mon(-v)}: общая длина резов увеличилась.`
        : 'Сумма сметы не изменилась.',
    lost.length ? `Цена листа не указана, в сумму не входит: ${lost.map(k => WC.MAT[k].short).join(', ')}.` : '',
  ];
}

/* Строки итога: сначала главная */
export function summary() {
  const all = ownList().reduce((a, p) => a + p.n, 0),
    used = MK.reduce((a, k) => a + usedIn(k).length, 0);
  return [
    `Обрезки использованы: ${used} из ${all}.`,
    ...MK.filter(k => piecesOf(k, idOf(k)).length).map(material),
    ...(used ? money() : []),
  ].filter(Boolean);
}

/* Строка списка: название плиты, применяется ли к плите проекта, сколько таких обрезков в раскрое */
export function about(p) {
  const d = decor(p.d),
    now = p.d === idOf(p.k),
    used = now ? usedIn(p.k).filter(({ piece: q }) => ['L', 'W', 'clean'].every(f => q[f] === p[f])).length : 0;
  return {
    now,
    name: p.d ? d?.short || p.d : WC.HOME[p.k].short,
    paint: d ? swatch(d) : sw(p.k),
    state: !now
      ? `не применяется, в проекте ${WC.MAT[p.k].short}`
      : used
        ? `в раскрое ${used} из ${p.n}`
        : WC.OWN.useful(state.b.rows, p.k, p, WC.MAT[p.k].grain)
          ? 'в раскрое не занят'
          : 'меньше любой детали',
  };
}
