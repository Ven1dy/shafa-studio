/* Строка каталога цен: разметка, цена, источник цены */
import { esc } from '../../../base/lib/format.js';
import { SEEN } from '../tabs/prices.js';
import { catalogPrice, ownRate } from './rates.js';

const num = v => String(v).replace('.', ',');
const day = s => s.split('-').reverse().join('.');
const shop = (g, text) =>
  g.url ? `<a href="${esc(g.url)}" target="_blank" rel="noopener">${esc(text)}</a>` : esc(text);

/* i - номер товара в goods(), по нему обработчики находят товар */
export const rowHtml = (g, i) => `<div class="ct-row" data-i="${i}">
<div class="ct-n"><span>${esc(g.name)}</span>${g.art ? `<small>артикул ${esc(g.art)}</small>` : ''}</div>
<label class="ct-p"><input inputmode="decimal" autocomplete="off" placeholder="нет" aria-label="${esc(g.name)}: цена в гривнах, единица - ${esc(g.unit)}" aria-describedby="ctE${i}" disabled><span>грн / ${esc(g.unit)}</span></label>
<div class="ct-s"></div>
<button data-back hidden aria-label="${esc(g.name)}: ${g.p ? 'вернуть цену прайса' : 'убрать цену'}">${g.p ? 'Вернуть цену прайса' : 'Убрать цену'}</button>
<small class="ct-e" id="ctE${i}" role="alert"></small></div>`;

/* Дата и источник действующей цены. Для измененной цены указана и цена прайса */
function sourceHtml(g, own) {
  if (own) {
    const from = [own.src, own.date && day(own.date)].filter(Boolean).join(', ') || 'источник не записан';
    return `<span>${esc(from)}</span>${g.p ? `<small>${shop(g, `в прайсе Kronas ${num(g.p)} грн`)}</small>` : ''}`;
  }
  return g.p ? `<span>${shop(g, 'прайс Kronas')} от ${SEEN}</span>` : '<b>Цены нет</b>';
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
