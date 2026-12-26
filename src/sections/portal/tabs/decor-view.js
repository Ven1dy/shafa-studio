/* Вывод сравнения материалов: список плит, таблица, итог */
import { WC } from '../../../core/calc/index.js';
import { esc, nf, pl } from '../../../base/lib/format.js';
import { state } from '../state.js';
import { mon, price, source } from './buy.js';
import { DECORS } from './decor-list.js';
import { decorRow } from './decor-row.js';
import { since } from '../catalog/fix-list.js';
import { current } from '../projects/list.js';

const TITLE = { F: 'Фасады', B: 'Корпус, полки, ящики', D: 'Стеновая панель и тумба' };
const PART = { plates: 'плиты', edge: 'кромка', cut: 'распил' };
const NONE = 'нет цены';

/* Разница со знаком */
export const money = v => {
  const r = Math.round(v);
  return (r > 0 ? '+' : r < 0 ? '-' : '') + mon(Math.abs(r));
};
const tone = v => (Math.round(v) > 0 ? ' up' : Math.round(v) < 0 ? ' down' : '');
const sum = v => (v === null ? NONE : mon(v));
const cell = v => (v === null ? '<td class="r">-</td>' : `<td class="r${tone(v)}">${money(v)}</td>`);

function options(k, id) {
  const now = WC.MAT[k].decor,
    opt = (v, m, row) =>
      `<option value="${v}"${v === id ? ' selected' : ''}>${esc(m.short)}, ${price(row) ? mon(price(row)) : NONE}</option>`,
    group = (t, grain) =>
      `<optgroup label="${t}">${DECORS.filter(d => d.grain === grain && d.home !== k && d !== now)
        .map(d => opt(d.id, d, decorRow('mat-' + k, d)))
        .join('')}</optgroup>`;
  return `<option value="">Выберите замену</option>${now ? opt('home', { short: 'Исходная: ' + WC.HOME[k].short }, decorRow('mat-' + k)) : ''}${group('Однотонные', false)}${group('Древесные', true)}`;
}

/* Откуда цена и чего не хватает */
function notes({ was, now, diff }) {
  const from = [now.plate, ...now.edges].filter(x => x.from).map(x => `<li>${source(x.from).slice(2)}</li>`),
    lost = [
      [was, 'сейчас'],
      [now, 'для замены'],
    ]
      .filter(([v]) => v.edge === null)
      .map(([, t]) => t),
    may = !current().closed; // в закрытом проекте цена не вписывается
  return `${lost.length ? `<p class="small">Кромка в разницу не вошла: ${lost.join(' и ')} ее цена неизвестна.${may && lost[0] === 'сейчас' ? ' Впишите цену в смете ниже.' : ''}</p>` : ''}${diff.gaps.includes('plates') ? `<p class="small">Нет цены плиты${may ? ': впишите ее в смете ниже' : ''}.</p>` : ''}<details class="small"><summary>Откуда цены замены</summary><ul>${from.join('')}</ul></details>`;
}

function table(x) {
  const { was, now, diff } = x,
    n = now.n - was.n,
    line = (t, a, b, d) => `<tr><th>${t}</th><td class="r">${a}</td><td class="r">${b}</td>${d}</tr>`,
    saw = v => `${nf(v.len, 0)} м${v.cut ? `<br>${mon(v.cut)}` : ''}`;
  return `<table><thead><tr><th></th><th class="r">${esc(was.m.short)}</th><th class="r">${esc(now.m.short)}</th><th class="r">Разница</th></tr></thead><tbody>${[
    line('Лист, мм', `${was.m.L} x ${was.m.W}`, `${now.m.L} x ${now.m.W}`, '<td></td>'),
    line(
      'Цена листа',
      sum(was.sheet || null),
      sum(now.sheet || null),
      cell(diff.plates === null ? null : now.sheet - was.sheet),
    ),
    line('Листов', was.n, now.n, `<td class="r">${n > 0 ? '+' + n : n}</td>`),
    line('Плиты', sum(was.plates), sum(now.plates), cell(diff.plates)),
    line('Кромка', sum(was.edge), sum(now.edge), cell(diff.edge)),
    line('Распил', saw(was), saw(now), cell(diff.cut)),
  ].join('')}</tbody><tfoot><tr><th colspan="3">Разница</th>${cell(diff.sum)}</tr></tfoot></table>`;
}

/* Карточка материала. x - результат compare или undefined, если замена не выбрана */
export function card(k, id, x) {
  const m = WC.MAT[k],
    row = decorRow('mat-' + k, m.decor),
    big = WC.tooBig(state.b.rows, k, m),
    warn = (l, t) =>
      `<p class="warn">Не помещается на лист: ${l.map(r => `№${r.n} ${esc(r.name)}`).join(', ')}. ${t}</p>`;
  return `<div class="dv"><label for="dv-${k}"><i class="sw m-${k}"></i>${TITLE[k]}</label><select id="dv-${k}">${options(k, id)}</select>${big.length && m.decor ? warn(big, 'Замените плиту: раскрой проекта неверен.') : ''}${
    !x
      ? `<p class="mut small">Сейчас ${esc(m.short)}: ${pl(WC.bought(state.sheets[k]).length, 'лист', 'листа', 'листов')}, ${price(row) ? mon(price(row)) + ' за лист' : NONE}.</p>`
      : x.big.length
        ? warn(x.big, 'Выберите плиту с большим листом.')
        : table(x) + notes(x)
  }</div>`;
}

export function total(list) {
  const ok = list.filter(x => x.diff),
    s = ok.reduce((a, x) => a + x.diff.sum, 0),
    gaps = [...new Set(ok.flatMap(x => x.diff.gaps))].map(k => PART[k]),
    ids = list
      .filter(x => x.now)
      .map(x => x.now.m.id)
      .filter(Boolean);
  return `<div class="dvt"><p class="big${tone(s)}">Итоговая разница: ${money(s)}${gaps.length ? `<small>без статей, у которых нет цены: ${gaps.join(', ')}</small>` : ''}</p>${new Set(ids).size < ids.length ? '<p class="small">Одинаковая плита выбрана для разных деталей: листы посчитаны отдельно, вместе их может понадобиться меньше.</p>' : ''}<div class="row"><button data-v="try">Примерить в 3D</button><button data-v="take" class="go"${ok.length < list.length ? ' disabled' : ''}>Взять в проект</button></div><p class="mut small">${since()} У плит не из прайса Kronas есть пометка. Где указана ссылка, перед заказом сверьте цену с ней. Цвет и рисунок на экране приближенные, выбирайте по образцу. В смете длина резов округляется до метра, поэтому ее итог может отличаться от этой разницы на цену одного метра${gaps.length ? ' и на статьи без цены' : ''}.</p></div>`;
}
