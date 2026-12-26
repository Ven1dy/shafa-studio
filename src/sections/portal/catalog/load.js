/* Каталог цен: загрузка прайса файлом, проверка совпадений, перенос цен в каталог */
import { $, calm } from '../../../base/lib/dom.js';
import { pl } from '../../../base/lib/format.js';
import { Store } from '../../../base/store/index.js';
import { drawHead, initBox } from './load-box.js';
import { columns, pairs } from './load-view.js';
import { choose, match, readFile, recheck, transfer } from './load-work.js';

let work = null, // открытый файл до переноса цен
  turn = 0; // номер последней загрузки: ответ более ранней не используется

const say = t => {
  $('pfMsg').textContent = t;
};

function count() {
  const n = work.pairs.filter(p => p.on).length;
  $('pfGo').textContent = n ? `Перенести в каталог: ${n}` : 'Ничего не отмечено';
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
      ? `${work.name}: ${pl(work.list.length, 'строка', 'строки', 'строк')} с ценой, товаров каталога найдено: ${found} из ${work.pairs.length}. Неуверенные совпадения не отмечены: проверьте их.`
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

/* Таблица сравнения исчезает, и страница становится короче: экран возвращается к блоку с сообщением, фокус - к
   выбору файла. На узком экране прокручивается вся страница,
   и блок останавливается под закрепленной шапкой. На широком прокручивается main, шапка его не закрывает */
function close(text) {
  const box = $('ctgFile'),
    head = document.querySelector('header'),
    over = getComputedStyle(head).position === 'sticky' ? head.offsetHeight : 0;
  work = null;
  draw();
  say(text);
  box.style.scrollMarginTop = over + 12 + 'px';
  box.scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth' });
  $('pfPick').focus({ preventScroll: true });
}

function apply() {
  const done = work;
  work = null; // до записи: подписчик хранилища не должен проверять закрытый файл
  const { count, other } = transfer(done);
  close(
    `Перенесено в каталог: ${pl(count, 'цена', 'цены', 'цен')}, изменились: ${other}. ${other ? 'Чтобы взять новые цены в проект, обновите цены в этом проекте.' : ''}`,
  );
}

/* Каталог изменился, пока файл открыт: таблица сравнения показывает новые цены, фокус остается в той же строке */
function sync() {
  if (work && recheck(work)) drawPairs(document.activeElement?.closest('#pfList [data-i]')?.dataset.i);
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
  $('pfGo').onclick = apply;
  $('pfNo').onclick = () => close('Каталог не изменен.');
  box.addEventListener('input', onInput);
  box.addEventListener('change', onChange);
  box.addEventListener('click', onClick);
  Store.on(sync);
  draw();
}
