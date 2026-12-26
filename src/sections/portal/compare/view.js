/* Сравнение вариантов: таблица и кнопки в разделе "Закупка" */
import { $ } from '../../../base/lib/dom.js';
import { esc, f1, nf } from '../../../base/lib/format.js';
import { Store } from '../../../base/store/index.js';
import { tab } from '../links/guest.js';
import { mixLine } from '../mix.js';
import { fromStore } from '../sizes.js';
import { state } from '../state.js';
import { mon, price } from '../tabs/buy.js';
import { cases, count, keepCase } from './cases.js';

const sum = (list, group) => list.filter(x => !group || x.g.startsWith(group)).reduce((a, x) => a + price(x) * x.q, 0);

const signed = v => (Math.round(v) > 0 ? '+' : '') + mon(v);

/* [название, значение для варианта]. c - { p, b, T, list }, now - вариант на экране */
const ROWS = [
  ['Ширина ниши, мм', c => f1(c.p.niche)],
  ['Верх фальшпанели, мм', c => f1(c.p.H)],
  ['Левая панель, мм', c => f1(c.p.P)],
  ['Полки слева, мм от пола', c => c.p.S[0].join(', ')],
  ['Полки справа, мм от пола', c => c.p.S[1].join(', ')],
  ['Состав', c => mixLine(c.p)],
  [
    'Листов',
    c =>
      c.T.cuts
        .map(x => `${esc(c.short[x.k])}: ${x.sheets}${x.own ? ` и свои обрезки, ${x.own} шт.` : ''}`)
        .join('<br>'),
  ],
  ['Кромка на деталях, м', c => nf(c.T.edges.reduce((a, e) => a + e.m, 0))],
  ['Отверстий', c => c.T.drilled],
  ['Плиты', c => mon(sum(c.list, 'Плиты'))],
  ['Кромка', c => mon(sum(c.list, 'Кромка'))],
  ['Фурнитура и крепеж', c => mon(sum(c.list, 'Фурнитура'))],
  ['Работы в цехе', c => mon(sum(c.list, 'Работы'))],
  ['Позиций без цены, в сумму не входят', c => c.list.filter(x => !price(x)).length],
  ['Проверка отверстий', c => (c.b.errs.length ? 'не проходит: ' + esc(c.b.errs[0]) : 'проходит')],
  ['Всего', c => mon(sum(c.list))],
  ['Разница', (c, now) => (c === now ? '' : signed(sum(c.list) - sum(now.list)))],
];

/* Варианты рассчитываются только при открытом разделе: один расчет занимает до секунды */
export function compare() {
  if ($('p-buy').hidden) return;
  const saved = cases();
  $('cvT').hidden = !saved.length;
  if (!saved.length) return;
  const all = [{ p: state.b.p }, ...saved].map(c => ({ ...c, ...count(c.p) })),
    now = all[0];
  $('cvT').tHead.innerHTML =
    `<tr><th></th><th>Сейчас на экране</th>${saved.map(c => `<th>Вариант ${c.key.slice(4)}</th>`).join('')}</tr>`;
  $('cvT').tBodies[0].innerHTML =
    ROWS.map(([title, value]) => {
      const base = value(now, now);
      return `<tr><th scope="row">${title}</th>${all
        .map(c => {
          const v = value(c, now);
          return `<td class="${v === base ? '' : 'dif'}">${v}</td>`;
        })
        .join('')}</tr>`;
    }).join('') +
    `<tr><th></th><td></td>${saved
      .map(
        c =>
          `<td><button data-open="${c.key}">Открыть</button> <button data-del="${c.key}" aria-label="Удалить вариант ${c.key.slice(4)}">Удалить</button></td>`,
      )
      .join('')}</tr>`;
}

export function initCompare() {
  const say = t => ($('cvM').textContent = t);
  $('cvAdd').onclick = () => say(keepCase(state.b.p));
  $('cvT').onclick = e => {
    const { open, del } = e.target.dataset;
    if (del) {
      Store.set(del, null);
      say('Вариант удален.');
    }
    if (!open) return;
    // свои размеры не меняются, пока не нажата кнопка "Сохранить у себя"
    state.guest = cases().find(c => c.key === open).p;
    tab(state.guest);
    fromStore();
    say(`Вариант ${open.slice(4)} открыт во всех разделах.`);
  };
}
