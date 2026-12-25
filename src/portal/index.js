/* Страница портала: порядок запуска разделов */
import { initAcceptBoard } from './accept/board.js';
import { initAcceptCard } from './accept/card.js';
import { initBuy } from './buy.js';
import { initCut } from './cut.js';
import { initExportExcel } from './export/excel.js';
import { initExportFiles } from './export/files.js';
import { initFilm } from './film.js';
import { initGuest } from './guest.js';
import { initHoles } from './holes.js';
import { initLink } from './link.js';
import { initModelCardEvents } from './model/card-events.js';
import { initModelGroups } from './model/groups.js';
import { initModelTools } from './model/tools.js';
import { initPartCard } from './part-card.js';
import { initRoute } from './route.js';
import { initSearch } from './search.js';
import { initSizes } from './sizes.js';
import { initStart } from './start.js';
import { initSurvey } from './survey/dialog.js';

export function initPortal() {
  initRoute();
  initModelGroups();
  initModelCardEvents();
  initModelTools();
  initCut();
  initSearch();
  initHoles();
  initFilm();
  initBuy();
  initSizes();
  initGuest();
  initLink();
  initPartCard();
  initSurvey();
  initAcceptCard();
  initAcceptBoard();
  initExportExcel();
  initExportFiles();
  initStart();
}
