/* Строка каталога цен: разметка, цена, источник цены */
import { esc } from '../../../base/lib/format.js';
import { SEEN } from '../tabs/prices.js';
import { catalogPrice, ownRate } from './rates.js';

const num = v => String(v).replace('.', ',');
const day = s => s.split('-').reverse().join('.');
const shop = (g, text) =>
  g.url ? `<a href="${esc(g.url)}" target="_blank" rel="noopener">${esc(text)}</a>` : esc(text);

const backText = g => (!g.p ? 'Убрать цену' : g.listed ? 'Вернуть цену прайса' : 'Вернуть цену из поиска');

/* i - номер товара в goods(), по нему обработчики находят товар */
export const rowHtml = (g, i) => `<div class="ct-row" data-i="${i}">
<div class="ct-n"><span>${esc(g.name)}</span>${g.about ? `<small>${esc(g.about)}</small>` : ''}</div>
<label class="ct-p"><input inputmode="decimal" autocomplete="off" placeholder="нет" aria-label="${esc(g.name)}: цена в гривнах, единица - ${esc(g.unit)}" aria-describedby="ctE${i}" disabled><span>грн / ${esc(g.unit)}</span></label>
<div class="ct-s"></div>
<button data-back hidden aria-label="${esc(g.name)}: ${backText(g).toLowerCase()}">${backText(g)}</button>
<small class="ct-e" id="ctE${i}" role="alert"></small></div>`;

/* Дата и источник действующей цены. Для измененной цены указана и цена в коде. Дата прайса и примечание относятся
   только к цене в коде, у цены из поиска даты нет */
function sourceHtml(g, own) {
  if (own) {
    const from = [own.date && day(own.date), own.src].filter(Boolean).join(', ') || 'источник не записан';
    return `<span>${esc(from)}</span>${g.p ? `<small>${shop(g, `${g.listed ? 'в прайсе' : 'в поиске'} Kronas ${num(g.p)} грн`)}</small>` : ''}`;
  }
  if (!g.p) return '<b>Цены нет</b>';
  const from = g.listed ? `${shop(g, 'прайс Kronas')} от ${SEEN}` : shop(g, 'страница Kronas');
  return `<span>${from}</span>${g.note ? `<small>${esc(g.note)}</small>` : ''}`;
}

/* Состояние поля: пустая строка - значение верное */
export function markRow(row, error) {
  row.input.setAttribute('aria-invalid', !!error);
  row.error.textContent = error;
}

/* row: { g, box, input, source, back, error, html }. keep - в поле идет ввод, его значение не заменяется */
export function drawRow(row, ready, keep) {
  const own = ownRate(row.g.key),
    p = catalogPrice(row.g.key),
    html = sourceHtml(row.g, own);
  if (!keep) row.input.value = p ? num(p) : '';
  row.input.disabled = row.back.disabled = !ready;
  row.back.hidden = !own;
  row.box.classList.toggle('none', !p);
  // ссылка с фокусом остается на месте, пока источник прежний
  if (row.html !== html) row.source.innerHTML = row.html = html;
}
