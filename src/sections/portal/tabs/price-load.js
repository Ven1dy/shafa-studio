/* Раздел "Закупка": загрузка прайса файлом, проверка совпадений, перенос цен в смету */
import { $ } from '../../../base/lib/dom.js';
import { pl } from '../../../base/lib/format.js';
import { Price } from '../../../core/price/index.js';
import { Store } from '../../../base/store/index.js';
import { state } from '../state.js';
import { buy } from './buy.js';
import { drawHead, initBox } from './price-box.js';
import { dropPrices, savePrices, stamp } from './price-file.js';
import { columns, pairs } from './price-view.js';
import { choose, match, picks, readFile } from './price-work.js';

let work = null, // открытый файл до переноса цен
  turn = 0, // номер последней загрузки: ответ более ранней не используется
  seen = '';

const say = t => {
  $('pfMsg').textContent = t;
};

function count() {
  const n = work.pairs.filter(p => p.on).length;
  $('pfGo').textContent = n ? `Перенести в смету: ${n}` : 'Ничего не отмечено';
  $('pfGo').disabled = !n;
}

function draw() {
  drawHead(!!work);
  $('pfWork').hidden = !work;
  if (!work) return;
  $('pfCols').innerHTML = columns(work);
  $('pfList').innerHTML = work.list.length ? pairs(work) : '';
  $('pfGo').hidden = !work.list.length;
  count();
}

function run() {
  match(work);
  const found = work.pairs.filter(p => p.r).length;
  draw();
  say(
    work.list.length
      ? `${work.name}: ${pl(work.list.length, 'строка', 'строки', 'строк')} с ценой, найдено ${found} из ${work.pairs.length} позиций сметы. Неуверенные совпадения не отмечены: проверьте их.`
      : `${work.name}: колонки не определились. Укажите их ниже.`,
  );
}

async function open(file) {
  if (!file) return;
  const my = ++turn;
  say(`Читаю ${file.name}...`);
  await new Promise(r => setTimeout(r, 30)); // вывод сообщения до разбора
  const got = await readFile(file).catch(() => 'Файл не прочитан.');
  if (my !== turn) return;
  if (typeof got === 'string') return say(got);
  work = got;
  run();
}

function close(text) {
  work = null;
  draw();
  say(text);
}

function apply() {
  const list = picks(work),
    { name, list: rows } = work;
  work = null;
  savePrices(name, list, Price.byArticle(rows));
  close(`Перенесено в смету: ${pl(list.length, 'цена', 'цены', 'цен')}.`);
}

/* Перерисовка сметы, если цены файла изменились здесь или на другом устройстве */
export function syncPrice() {
  if (seen === stamp()) return;
  seen = stamp();
  buy();
  if (!work) draw();
}

const pairAt = t => {
  const row = t.closest('[data-i]');
  return row && work.pairs[+row.dataset.i];
};

function onInput(e) {
  const t = e.target;
  if (!('q' in t.dataset)) return;
  pairAt(t).search = t.value;
  drawPairs(t.closest('[data-i]').dataset.i);
}

function drawPairs(focus) {
  const none = $('pfList').querySelector('.pf-none');
  if (none) work.none = none.open;
  $('pfList').innerHTML = pairs(work);
  count();
  const row = focus !== undefined && $('pfList').querySelector(`[data-i="${focus}"]`),
    to = row && (row.querySelector('[data-q]') || row.querySelector('[data-find]'));
  if (!to) return;
  to.focus();
  if (to.value) to.setSelectionRange(to.value.length, to.value.length);
}

function onChange(e) {
  const t = e.target;
  if ('on' in t.dataset) {
    pairAt(t).on = t.checked;
    return count();
  }
  const field = t.dataset.col,
    tab = field && t.closest('[data-tab]').dataset.tab;
  if (t.id === 'pfBoard') work.board = t.value;
  else if (field) {
    work.maps[tab].cols[field] = +t.value;
    if (field === 'art') work.maps[tab].cols.code = -1;
  } else return;
  work.open = true;
  run();
  /* список колонок создан заново: фокус возвращается на измененное поле */
  $('pfCols')
    .querySelector(field ? `[data-tab="${tab}"] [data-col="${field}"]` : '#pfBoard')
    ?.focus();
}

function onClick(e) {
  const t = e.target.closest('button');
  if (!t) return;
  const pair = work && pairAt(t);
  if ('find' in t.dataset) pair.search = pair.search === null ? '' : null;
  else if (t.dataset.hit) choose(pair, work.list[+t.dataset.hit]);
  else return;
  drawPairs(t.closest('[data-i]').dataset.i);
}

export function initPriceLoad() {
  const box = initBox(open);
  $('pfDrop').onclick = () => {
    dropPrices(state.BUY);
    close('Цены из файла удалены, в смете прежние цены.');
  };
  $('pfGo').onclick = apply;
  $('pfNo').onclick = () => close('Смета не изменена.');
  box.addEventListener('input', onInput);
  box.addEventListener('change', onChange);
  box.addEventListener('click', onClick);
  Store.on(syncPrice);
  draw();
}
