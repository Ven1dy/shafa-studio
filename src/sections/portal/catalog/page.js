/* Страница "Каталог цен": заголовок, место для загрузки прайса, поиск, таблица товаров */
import { $ } from '../../../base/lib/dom.js';
import { Store } from '../../../base/store/index.js';
import { drawTable, initTable, resetKept } from './table.js';

/* Содержимое ctgFile задает загрузка прайса, поэтому разметка создается один раз */
const HTML = `<div class="head"><h2>Каталог цен</h2><a class="ct-back" href="#projects">Назад к проектам</a></div>
<p class="mut">Каталог общий для всех проектов. Изменение цены не меняет сметы проектов, пока в проекте не нажато обновление цен. Если у товара в проекте цены еще не было, она зафиксируется при открытии проекта.</p>
<p id="ctMsg" role="status"></p>
<section id="ctgFile"></section>
<div class="nums" id="ctNums"></div>
<div class="ct-bar"><input type="search" id="ctFind" autocomplete="off" placeholder="Название или артикул" aria-label="Поиск товара по названию или артикулу"><button id="ctNone" aria-pressed="false">Без цены</button></div>
<div id="ctList"></div><p id="ctEmpty" class="mut" role="status" hidden></p>`;

/* Состояние хранилища, при котором цены недоступны или не сохранятся */
const trouble = () =>
  Store.mode === 'wait' ? 'Загружаю цены...' : Store.ready && Store.mode !== 'off' ? '' : Store.text;

function draw() {
  $('ctMsg').textContent = trouble();
  drawTable();
}

export function showCatalog() {
  resetKept();
  draw();
}

export function initCatalog() {
  $('ctg').innerHTML = HTML;
  initTable();
  Store.on(() => $('p-prices').hidden || draw());
}
