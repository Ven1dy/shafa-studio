/* Шаблоны отверстий 1:1: окно выбора и печать */
import { $ } from '../../../base/lib/dom.js';
import { esc, pl } from '../../../base/lib/format.js';
import { Stencil } from '../../../core/stencil/index.js';
import { state } from '../state.js';
import { drawing, size } from './drawing.js';
import { sheets } from './page.js';
import { clearPrint, printSheets } from './print.js';

let made, // { b, list, left, ends } для показанного расчета
  whole = false, // показан весь проект, иначе одна деталь
  off = new Set(); // ключи шаблонов, снятых с печати

const part = () => state.b.variants[state.curV];
const shown = () => (whole ? made.list : made.list.filter(t => t.uses.some(u => u.v === part())));
const chosen = () => shown().filter(t => !off.has(t.key));

function holesText(t) {
  const n = {};
  for (const h of t.holes) n[size(h)] = (n[size(h)] || 0) + 1;
  return Object.entries(n)
    .map(([s, k]) => (k > 1 ? `${k} шт. ${s}` : s))
    .join(', ');
}

const row = t => `<label class="st10-row"><input type="checkbox" value="${t.id}"${off.has(t.key) ? '' : ' checked'}>
<span class="st10-pic">${drawing(t)}</span><span><b>${t.id}. ${esc(t.title)}</b><small>${holesText(t)}, ${t.corner ? 'к углу' : 'к кромке'}</small><small>${pl(t.places, 'место', 'места', 'мест')}: ${[...new Set(t.uses.map(u => '№' + u.v.key))].join(', ')}</small>${t.mirror ? `<small>зеркальный к шаблону ${t.mirror}</small>` : ''}</span></label>`;

/* Что шаблонами не размечается */
function rest() {
  const left = made.left.filter(g => whole || g.v === part()),
    ends = whole ? made.ends : part().holes.filter(h => !h.f).length;
  return [
    left.length &&
      `Без шаблона, размечать по карте: ${left.map(g => `№${g.v.key} ${g.face === 2 ? 'оборот' : 'лицо'}, ${g.holes.map(h => `${h.x} ; ${h.y}`).join(', ')}`).join('. ')}.`,
    ends && `Отверстия в торцах размечать по карте: ${ends} шт.${whole ? '' : ' в детали'}`,
  ]
    .filter(Boolean)
    .join(' ');
}

function total() {
  const list = chosen(),
    pages = list.reduce((a, t) => a + sheets(t).length, 0);
  $('st10N').textContent = list.length
    ? `${pl(list.length, 'шаблон', 'шаблона', 'шаблонов')}, ${pl(pages, 'лист', 'листа', 'листов')} А4`
    : 'Ничего не выбрано';
  $('st10Go').disabled = !list.length;
  $('st10All').textContent = list.length === shown().length ? 'Снять все' : 'Выбрать все';
}

function draw() {
  if (!made || made.b !== state.b) made = { b: state.b, ...Stencil.build(state.b) };
  const list = shown();
  $('st10A').textContent = `Деталь №${part().key}`;
  $('st10A').setAttribute('aria-pressed', !whole);
  $('st10B').setAttribute('aria-pressed', whole);
  $('st10I').textContent = whole ? 'Все детали проекта' : `${part().name}${part().tag ? ', ' + part().tag : ''}`;
  $('st10L').innerHTML = list.map(row).join('') || '<p class="mut">На пласти этой детали отверстий нет.</p>';
  $('st10R').textContent = rest();
  $('st10All').hidden = !list.length;
  total();
}

/* После пересчета проекта открытое окно показывает новые шаблоны */
export function showStencils() {
  if ($('st10').open) draw();
}

export function initStencils() {
  $('st10O').onclick = () => {
    whole = false;
    off = new Set();
    draw();
    $('st10').showModal();
    $('st10L').scrollTop = 0;
  };
  for (const [id, all] of [
    ['st10A', false],
    ['st10B', true],
  ])
    $(id).onclick = () => {
      whole = all;
      draw();
      $('st10L').scrollTop = 0;
    };
  $('st10L').onchange = e => {
    const { key } = made.list.find(t => t.id === +e.target.value);
    if (e.target.checked) off.delete(key);
    else off.add(key);
    total();
  };
  $('st10All').onclick = () => {
    const all = chosen().length === shown().length;
    for (const t of shown()) all ? off.add(t.key) : off.delete(t.key);
    draw();
  };
  $('st10Go').onclick = () => printSheets(chosen().flatMap(sheets));
  $('st10X').onclick = () => $('st10').close();
  $('st10').onclick = e => {
    if (e.target === $('st10')) $('st10').close();
  };
  // браузер телефона может не прислать afterprint: листы убираются и при закрытии окна
  $('st10').onclose = clearPrint;
  addEventListener('afterprint', clearPrint);
}
