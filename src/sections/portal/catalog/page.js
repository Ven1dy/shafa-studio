/* Страница "Каталог цен": заголовок, место для загрузки прайса, поиск, таблица товаров */
import { $ } from '../../../base/lib/dom.js';
import { Store } from '../../../base/store/index.js';
import { projectOf } from '../projects/list.js';
import { drawTable, initTable, resetKept } from './table.js';

let loaded = false; // записи прочитаны хотя бы раз

/* Содержимое ctgFile задает загрузка прайса, поэтому разметка создается один раз */
const HTML = `<div class="head"><h2>Каталог цен</h2><a class="ct-back" id="ctBack" href="#buy" hidden></a></div>
<p class="mut ct-about">Каталог общий для всех проектов. Готовые сметы от него не меняются.</p>
<details class="ct-more mut"><summary>Как цены попадают в проект</summary><p>Цены проекта зафиксированы. Новая цена из каталога действует в проекте после обновления цен в его разделе "Закупка". Если у товара в проекте цены еще не было, она зафиксируется при открытии проекта.</p></details>
<p id="ctMsg" role="status"></p>
<details class="ct-load" id="ctLoad"><summary>Загрузить цены из файла</summary><section id="ctgFile"></section></details>
<div class="nums" id="ctNums"></div>
<div class="ct-bar"><input type="search" id="ctFind" autocomplete="off" placeholder="Название или артикул" aria-label="Поиск товара по названию или артикулу"><button id="ctNone" aria-pressed="false">Без цены</button></div>
<div id="ctList"></div><p id="ctEmpty" class="mut" role="status" hidden></p>`;

/* Состояние хранилища, при котором цены недоступны или не сохранятся */
const trouble = () =>
  Store.mode === 'wait' ? 'Загружаю цены...' : Store.ready && Store.mode !== 'off' ? '' : Store.text;

/* Название проекта известно после первого чтения записей, при сбое связи оно остается прежним */
function backLink() {
  const p = projectOf(Store.project);
  loaded ||= Store.ready;
  $('ctBack').hidden = !loaded || !p;
  $('ctBack').textContent = p ? `Вернуться в проект ${p.name}` : '';
}

function draw() {
  backLink();
  $('ctMsg').textContent = trouble();
  drawTable();
}

export function showCatalog() {
  resetKept();
  draw();
}

export function initCatalog() {
  $('ctg').innerHTML = HTML;
  // на телефоне блок загрузки свернут: иначе поиск и таблица находятся за пределами экрана
  $('ctLoad').open = !matchMedia('(max-width: 760px)').matches;
  $('p-prices').addEventListener('drop', () => ($('ctLoad').open = true));
  initTable();
  Store.on(() => $('p-prices').hidden || draw());
}
