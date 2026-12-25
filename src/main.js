/* Точка входа: порядок запуска разделов. Загрузка модуля ничего не меняет на странице, это делают функции init */
import { initAlbum } from './sections/album/index.js';
import { initDraw } from './view/draw/index.js';
import { initLink } from './base/link/index.js';
import { initPopup } from './three/popup/index.js';
import { initPortal } from './sections/portal/index.js';
import { initShop } from './sections/shop/index.js';
import { initSide } from './sections/side/index.js';

/* Ошибка одного раздела выводится в консоль и не останавливает запуск остальных */
for (const init of [initDraw, initPopup, initAlbum, initShop, initSide, initLink, initPortal])
  try {
    init();
  } catch (e) {
    reportError(e);
  }
