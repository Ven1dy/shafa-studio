/* Блок цен проекта в закупке: разметка таблицы изменений и кнопок */
import { esc } from '../../../base/lib/format.js';
import { money } from '../tabs/decor-view.js';
import { day, num, since } from './fix-list.js';

/* data-f - имя элемента: по нему после перерисовки возвращается фокус */
const button = (f, text, more = '') => `<button data-f="${f}"${more}>${text}</button>`;
const head = text => `<div class="fx-head"><h3>${text}</h3><a href="#prices" data-f="catalog">Каталог цен</a></div>`;
const price = v => (v ? `${num(v)} грн` : 'нет цены');

function row(x, on) {
  const note = x.q
    ? `В смете ${num(x.q)} ${esc(x.unit.replace('.', ''))}. Цена каталога: ${esc(x.src)}.`
    : `Цена каталога: ${esc(x.src)}.`;
  return `<tr><td><input type="checkbox" data-f="k-${esc(x.key)}" data-key="${esc(x.key)}" aria-label="${esc(x.name)}: обновить цену"${on ? ' checked' : ''}></td><td>${esc(x.name)}<small>${note}</small>${
    x.fixedBy.length
      ? `<small class="fx-own">${esc(x.fixedBy.join('; ').replace(/^./, c => c.toUpperCase()))}: обновление ее не заменит${x.q ? ', изменятся остальные строки с этим товаром' : ''}.</small>`
      : ''
  }</td><td class="r" data-t="В проекте">${price(x.was)}</td><td class="r" data-t="В каталоге">${price(x.now)}</td><td class="r" data-t="К смете">${x.q ? money(x.diff) : 'без изменений'}</td></tr>`;
}

function table(rows, off, open) {
  const on = rows.filter(x => !off.has(x.key)),
    sum = on.reduce((a, x) => a + x.diff, 0);
  return `<details${open ? ' open' : ''}><summary data-f="open">В каталоге изменились цены: ${rows.length}</summary><table><thead><tr><th></th><th>Позиция</th><th class="r">Цена проекта</th><th class="r">Цена каталога</th><th class="r">Разница в смете</th></tr></thead><tbody>${rows
    .map(x => row(x, !off.has(x.key)))
    .join(
      '',
    )}</tbody></table><p>Отмечено ${on.length} из ${rows.length}, сумма сметы изменится на <b>${money(sum)}</b>.</p><div class="row">${button('some', 'Обновить отмеченные', on.length ? ' class="go"' : ' disabled')}${button('all', 'Обновить все')}</div></details>`;
}

const rest = list =>
  `<div class="fx-rest"><p>Изменились цены товаров вне сметы (плиты на замену, их кромка и другие): ${list.length}. На сумму сметы они не влияют, только на сравнение материалов.</p>${button('rest', 'Обновить цены вне сметы')}</div>`;

/* Последствия закрытия, их называет и вопрос на странице проектов */
export const CLOSING =
  'Смета сохранится такой, как сейчас: количество, цены и сумма не изменятся, даже если изменится каталог или расчет.';

const question = `<div class="fx-ask"><p><b>Закрыть проект?</b> ${CLOSING} Отметки "куплено" останутся доступны. Проект можно открыть снова.</p><div class="row">${button('yes', 'Да, закрыть', ' class="go"')}${button('no', 'Не закрывать')}</div></div>`;

const shut = (date, saved) => `Проект закрыт ${day(date)}, ${saved ? 'смета не меняется' : 'цены не меняются'}`;

const differ = sum =>
  `<p>По текущим размерам, плитам и расчету смета была бы другой: <b>${num(Math.round(sum))} грн</b>. Здесь показана сохраненная при закрытии.</p>`;

/* Открыт вариант из ссылки или сравнения. Цены общие с проектом, а смета на экране - варианта: по ней нельзя судить,
   как обновление изменит смету проекта, поэтому действий с ценами здесь нет */
const other = (closed, count) =>
  `${head(closed ? shut(closed) : since().slice(0, -1))}<p>Сейчас открыт другой вариант: смета на экране посчитана по его размерам и плитам, но по ценам вашего проекта.${
    count ? ` В каталоге изменились цены: ${count}.` : ''
  } ${closed ? 'Открыть проект снова' : 'Обновить цены и закрыть проект'} можно после возврата в него.</p><div class="row">${button('home', 'Вернуться в свой проект')}</div>`;

/* v: guest - открыт другой вариант, closed - дата закрытия, saved - смета сохранена, other - см. otherSum(), rows и rest - см. differs(), off - ключи без флажка, open - таблица раскрыта,
   ask - показан вопрос о закрытии, undo - есть обновление, которое можно отменить */
export function fixView(v) {
  if (v.guest) return other(v.closed, v.rows.length + v.rest.length);
  if (v.closed)
    return `${head(shut(v.closed, v.saved))}<p class="mut">${since()} Обновление из каталога, правка цен и выбор работ недоступны.</p>${v.other === null ? '' : differ(v.other)}<div class="row">${button('reopen', 'Открыть снова')}</div>`;
  return `${head(since().slice(0, -1))}<p class="mut">${
    v.rows.length || v.rest.length
      ? 'Смета считается по ценам проекта, пока вы не обновите их.'
      : 'Они совпадают с каталогом. Если цены в каталоге изменятся, смета останется прежней.'
  }</p>${v.rows.length ? table(v.rows, v.off, v.open) : ''}${v.rest.length ? rest(v.rest) : ''}${
    v.ask
      ? question
      : `<div class="row fx-end">${v.undo ? button('undo', 'Вернуть прежние цены') : ''}${button('close', 'Закрыть проект')}</div>`
  }`;
}
