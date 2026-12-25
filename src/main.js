/* Точка входа: порядок запуска разделов. Загрузка модуля ничего не меняет на странице, это делают функции init */
import { initAlbum } from './album/index.js';
import { initDraw } from './draw/index.js';
import { initLink } from './link/index.js';
import { initPopup } from './popup/index.js';
import { initPortal } from './portal/index.js';
import { initShop } from './shop/index.js';
import { initSide } from './side/index.js';

/* Ошибка одного раздела выводится в консоль и не останавливает запуск остальных */
for (const init of [initDraw, initPopup, initAlbum, initShop, initSide, initLink, initPortal])
  try {
    init();
  } catch (e) {
    reportError(e);
  }
