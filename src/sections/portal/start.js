/* Запуск портала */
import { money } from './tabs/buy.js';
import { calc } from './calc.js';
import { cons } from './tabs/cons.js';
import { drawSheet } from './tabs/cut.js';
import { book } from './export/excel.js';
import { model3 } from './export/files.js';
import { steps } from './tabs/film.js';
import { renameOld } from './tabs/hardware.js';
import { good } from './links/guest.js';
import { drawParts, drawPart } from './tabs/holes.js';
import { progress } from './marks.js';
import { syncPrice } from './tabs/price-load.js';
import { route } from './links/route.js';
import { fromStore, tagsIn } from './sizes.js';
import { state } from './state.js';
import { Store } from '../../base/store/index.js';

export function initStart() {
  window.__book = book;
  window.__m3 = model3;
  calc({}, true);
  try {
    const g = JSON.parse(sessionStorage.getItem('garderob-guest'));
    if (good(g)) state.guest = g;
  } catch (e) {}
  if (state.guest) fromStore();
  // прежние ключи цен фурнитуры с номером строки
  Store.on(why => {
    if (why === 'remote') Store.put(renameOld(Store.all()));
  });
  Store.start().then(() => {
    if (Store.mode === 'local') {
      Store.put(renameOld(Store.all()));
      tagsIn();
      fromStore();
      drawSheet();
      drawParts();
      drawPart();
      steps();
      money(true);
      syncPrice();
      cons();
      progress();
    }
  });
  route();
}
