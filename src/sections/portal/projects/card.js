/* Карточка проекта: размеры, ход работ, даты, заметка, меню */
import { readFix } from '../../../core/catalog/index.js';
import { MODELS } from '../../../core/project/index.js';
import { esc, f1, pl } from '../../../base/lib/format.js';
import { Store } from '../../../base/store/index.js';
import { DEF, inside } from '../sizes.js';

/* "2026-12-26" -> "26.12.2026" */
const day = d => d.split('-').reverse().join('.');

/* Размер из записей проекта. Недопустимый заменяется исходным, как в sizes.js. field - поле с границами */
const size = (area, key, field) => {
  const v = area.num('dim-' + key, DEF[key]);
  return f1(inside(field, v) ? v : DEF[key]);
};

/* Ниша и высота проекта. Читаются из записей: расчет выполняется только для открытого проекта */
export function sizesOf(id) {
  const area = Store.of(id);
  return `${size(area, 'niche', 'pW')} x ${size(area, 'H', 'pH')} мм`;
}

function facts(p) {
  const area = Store.of(p.id),
    bought = Object.keys(area.all()).filter(k => k.startsWith('buy-') && area.has(k)).length,
    prices = readFix(area.get('fix'))?.date;
  return [
    ['Ниша и высота', sizesOf(p.id)],
    ['Куплено', bought ? pl(bought, 'позиция', 'позиции', 'позиций') : 'пока ничего'],
    ['Цены', prices ? 'от ' + day(prices) : 'еще не зафиксированы'],
    p.made ? ['Создан', day(p.made)] : null,
  ].filter(Boolean);
}

const act = (p, name, text) => `<button data-act="${name}" data-id="${p.id}">${text}</button>`;

const menu = (p, opened) =>
  `<div class="pj-m"><button data-act="menu" data-id="${p.id}" aria-expanded="${opened}" aria-label="Действия: ${esc(p.name)}" title="Действия с проектом"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h.01M12 12h.01M19 12h.01"/></svg></button><div class="pj-l"${opened ? '' : ' hidden'}>${act(p, 'rename', 'Переименовать')}${act(p, 'note', p.note ? 'Изменить заметку' : 'Добавить заметку')}${p.closed ? act(p, 'reopen', 'Открыть снова') : act(p, 'close', 'Закрыть проект')}${p.id === Store.first ? '' : act(p, 'remove', 'Удалить')}</div></div>`;

/* p - проект из списка, opened - меню раскрыто */
export function card(p, opened) {
  const now = p.id === Store.project,
    state = [now ? '<b class="now">Сейчас выбран</b>' : '', p.closed ? `<b>Закрыт ${day(p.closed)}</b>` : ''].join('');
  return `<li class="pj${now ? ' on' : ''}"><div class="pj-h"><h4><button data-act="open" data-id="${p.id}"${now ? ' aria-current="true"' : ''}>${esc(p.name)}</button></h4>${menu(p, opened)}</div><p class="mut">${MODELS[p.model]}</p>${state ? `<p class="pj-s">${state}</p>` : ''}<dl>${facts(
    p,
  )
    .map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`)
    .join('')}</dl>${p.note ? `<p class="pj-n">${esc(p.note)}</p>` : ''}</li>`;
}
