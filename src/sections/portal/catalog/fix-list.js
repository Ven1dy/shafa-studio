/* Цены проекта, которые отличаются от каталога: товары сметы и остальные товары */
import { Store } from '../../../base/store/index.js';
import { state } from '../state.js';
import { goodOf, keyOfRow } from './goods.js';
import { fixed, newer, ownRate } from './rates.js';

/* "2026-12-26" -> "26.12.2026" */
export const day = s => s.split('-').reverse().join('.');
export const num = v => v.toLocaleString('ru-RU', { maximumFractionDigits: 2 }).replace(/\s/g, ' ');

/* Дата цен одной фразой: над сметой, в сравнении плит и в Excel. Дата общая для всех цен проекта:
   после обновления одной цены это дата обновления, поэтому она так и названа */
export function since() {
  const fix = fixed();
  if (!fix) return 'Цены проекта еще не зафиксированы.';
  return `Цены проекта зафиксированы${fix.date ? ', последнее обновление ' + day(fix.date) : ''}.`;
}

/* Почему в строке сметы действует не цена проекта, пустая строка - действует она */
function reason(x) {
  const own = Store.num('price-' + x.id, null);
  if (own !== null) return own ? `действует ваша цена ${num(own)} грн` : 'вы удалили цену в смете';
  return x.from?.file ? `действует цена из файла, ${num(x.from.p)} грн` : '';
}

/* Один товар бывает в нескольких строках сметы: одинаковая плита для разных деталей.
   q - количество в строках, сумма которых изменится, fixedBy - причины по остальным строкам */
function good(c, lines) {
  const live = lines.filter(x => !reason(x)),
    q = live.reduce((a, x) => a + x.q, 0),
    rate = ownRate(c.key);
  return {
    ...c,
    name: [...new Set(lines.map(x => x.n))].join('; '),
    unit: lines[0].u,
    q,
    diff: (c.now - c.was) * q,
    fixedBy: [...new Set(lines.map(reason).filter(Boolean))],
    src: rate
      ? [rate.date && day(rate.date), rate.src].filter(Boolean).join(', ')
      : goodOf(c.key)?.listed
        ? 'прайс Kronas'
        : 'страница Kronas',
  };
}

/* { rows - товары сметы с другой ценой в каталоге, rest - ключи товаров вне сметы } */
export function differs() {
  const lines = new Map();
  for (const x of state.BUY) {
    const key = x.from?.key || keyOfRow(x.id, x.n);
    lines.set(key, [...(lines.get(key) || []), x]);
  }
  const all = newer();
  return {
    rows: all.filter(c => lines.has(c.key)).map(c => good(c, lines.get(c.key))),
    rest: all.filter(c => !lines.has(c.key)).map(c => ({ ...c, name: goodOf(c.key).name })),
  };
}
