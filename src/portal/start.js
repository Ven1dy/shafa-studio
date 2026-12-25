/* Запуск портала */
import { money } from './buy.js';
import { calc } from './calc.js';
import { drawSheet } from './cut.js';
import { book } from './export/excel.js';
import { model3 } from './export/files.js';
import { steps } from './film.js';
import { good } from './guest.js';
import { drawParts, drawPart } from './holes.js';
import { progress } from './marks.js';
import { route } from './route.js';
import { fromStore, tagsIn } from './sizes.js';
import { state } from './state.js';
import { Store } from '../store/index.js';

export function initStart() {
  window.__book = book;
  window.__m3 = model3;
  calc({}, true);
  try {
    const g = JSON.parse(sessionStorage.getItem('garderob-guest'));
    if (good(g)) state.guest = g;
  } catch (e) {}
  if (state.guest) fromStore();
  Store.start().then(() => {
    if (Store.mode === 'local') {
      tagsIn();
      fromStore();
      drawSheet();
      drawParts();
      drawPart();
      steps();
      money(true);
      progress();
    }
  });
  route();
}
