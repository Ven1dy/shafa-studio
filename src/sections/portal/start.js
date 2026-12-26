/* Запуск портала */
import { money } from './tabs/buy.js';
import { calc } from './calc.js';
import { cons } from './tabs/cons.js';
import { drawSheet } from './tabs/cut.js';
import { book } from './export/excel.js';
import { model3 } from './export/files.js';
import { steps } from './tabs/film.js';
import { renameOld } from './tabs/hardware.js';
import { notice, tabGuest } from './links/guest.js';
import { drawParts, drawPart } from './tabs/holes.js';
import { progress } from './marks.js';
import { openProject, projectOf, remembered } from './projects/list.js';
import { fixPrices, initSwitch } from './projects/switch.js';
import { syncPrice } from './tabs/price-box.js';
import { route } from './links/route.js';
import { fromStore, tagsIn } from './sizes.js';
import { state } from './state.js';
import { Store } from '../../base/store/index.js';

/* Открытого проекта нет в списке: его удалили в другой вкладке или на другом устройстве. Открывается первый.
   Только что созданный проект в списке есть всегда: хранилище дополняет ответ базы своими записями */
function replaceLost() {
  if (!Store.ready || projectOf(Store.project)) return;
  openProject(Store.first);
  notice('Открытого проекта больше нет в списке, показан первый проект.');
}

export function initStart() {
  window.__book = book;
  window.__m3 = model3;
  calc({}, true);
  Store.open(remembered());
  initSwitch();
  // вызывается раньше подписки initSwitch: она записывает цены в открытый проект, а проекта может уже не быть
  Store.on(why => why === 'remote' && replaceLost(), true);
  // прежние ключи цен фурнитуры с номером строки
  Store.on(why => {
    if (why === 'remote' || why === 'open') Store.put(renameOld(Store.all()));
  });
  Store.start().then(() => {
    if (Store.mode === 'local') {
      Store.put(renameOld(Store.all()));
      fixPrices();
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
  // в браузере записи уже прочитаны, на claude.ai они придут событием 'remote'
  replaceLost();
  state.guest = tabGuest();
  if (state.guest) fromStore();
  route();
}
