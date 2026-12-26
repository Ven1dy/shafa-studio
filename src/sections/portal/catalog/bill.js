/* Смета, которую показывает портал: сохраненная у закрытого проекта, посчитанная у открытого */
import { readBill } from '../../../core/catalog/index.js';
import { Store } from '../../../base/store/index.js';
import { current } from '../projects/list.js';
import { state } from '../state.js';

export const BILL = 'bill'; // ключ записи со сметой закрытого проекта
let memo = { text: null, bill: null };

/* { lines, jobs } или null. Вариант из ссылки или сравнения считается заново: сохранена смета проекта, а не варианта */
export function savedBill() {
  if (state.guest || !current().closed) return null;
  const text = Store.get(BILL);
  if (memo.text !== text) memo = { text, bill: readBill(text) };
  return memo.bill;
}

export const billLines = () => savedBill()?.lines || state.BUY;

export const billSum = (price, lines = billLines()) => lines.reduce((a, x) => a + price(x) * x.q, 0);

/* Сумма по текущему расчету, если он отличается от сохраненной сметы, иначе null */
export function otherSum(price) {
  const saved = savedBill(),
    key = list => list.map(x => [x.id, x.q, price(x)].join()).join(';');
  return !saved || key(saved.lines) === key(state.BUY) ? null : billSum(price, state.BUY);
}

/* Источник цены, по которой посчитана сумма строки */
export const origin = x =>
  x.saved
    ? x.origin
    : Store.num('price-' + x.id, null) !== null
      ? 'своя цена'
      : !x.from
        ? 'нет цены'
        : x.from.file
          ? 'файл прайса'
          : x.from.fixed
            ? 'цена проекта'
            : x.from.catalog
              ? 'каталог цен'
              : 'прайс Kronas';
