/* Таблица каталога цен: группы товаров, поиск, отбор товаров без цены, сводка */
import { $ } from '../../../base/lib/dom.js';
import { Store } from '../../../base/store/index.js';
import { goods } from './goods.js';
import { catalogPrice, ownRate } from './rates.js';
import { drawRow, rowHtml } from './row.js';
import { editing, initRowEdit } from './row-edit.js';

let rows = [];
let onlyNone = false; // отбор "без цены"
let kept = new Set(); // строки, которые после ввода цены остаются в отборе "без цены"

const plain = s => s.toLowerCase().replace(/\u0451/g, 'е');
const none = row => !catalogPrice(row.g.key);
const rowOf = el => rows[el.closest('.ct-row')?.dataset.i];

/* Строки создаются один раз, дальше меняются только их значения: фокус и набранный текст сохраняются */
function build() {
  const list = goods(),
    groups = [...new Set(list.map(g => g.group))];
  $('ctList').innerHTML = groups
    .map(t => `<section><h3>${t}</h3>${list.map((g, i) => (g.group === t ? rowHtml(g, i) : '')).join('')}</section>`)
    .join('');
  rows = list.map((g, i) => {
    const box = $('ctList').querySelector(`[data-i="${i}"]`),
      at = s => box.querySelector(s);
    return { g, box, input: at('input'), source: at('.ct-s'), back: at('[data-back]'), error: at('.ct-e'), html: '' };
  });
}

function filter() {
  const words = plain($('ctFind').value).split(/\s+/).filter(Boolean);
  let count = 0;
  for (const row of rows) {
    const text = plain(`${row.g.name} ${row.g.art}`),
      fits = !onlyNone || none(row) || kept.has(row) || row.box.contains(document.activeElement);
    row.box.hidden = !fits || !words.every(w => text.includes(w));
    if (!row.box.hidden) count++;
  }
  for (const s of $('ctList').children) s.hidden = !s.querySelector('.ct-row:not([hidden])');
  $('ctNone').setAttribute('aria-pressed', onlyNone);
  $('ctEmpty').hidden = count > 0;
  $('ctEmpty').textContent = words.length ? 'Товаров по запросу нет.' : 'У всех товаров есть цена.';
}

function totals() {
  const cell = (n, text) => `<div><b>${n}</b>${text}</div>`;
  $('ctNums').innerHTML =
    cell(rows.length, 'товаров') +
    cell(rows.filter(none).length, 'без цены') +
    cell(rows.filter(r => ownRate(r.g.key)).length, 'изменено');
}

/* На широком экране источник ограничен двумя строками, полный текст - в подсказке */
function drawOne(row) {
  drawRow(row, Store.ready, editing(row));
  row.source.title = row.source.querySelector('span')?.textContent || '';
}

/* Обновляет значения по записям каталога */
export function drawTable() {
  if (!rows.length) build();
  rows.forEach(drawOne);
  totals();
  filter();
}

/* Страница открыта заново: строки с введенной ценой выходят из отбора "без цены" */
export function resetKept() {
  kept = new Set();
}

export function initTable() {
  $('ctFind').addEventListener('input', filter);
  $('ctNone').onclick = () => {
    onlyNone = !onlyNone;
    resetKept();
    filter();
  };
  initRowEdit($('ctList'), rowOf, {
    before: row => kept.add(row),
    done: drawOne,
  });
}
