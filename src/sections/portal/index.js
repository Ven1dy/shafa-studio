/* Страница портала: порядок запуска разделов */
import { initAcceptBoard } from './accept/board.js';
import { initAcceptCard } from './accept/card.js';
import { initBuy } from './tabs/buy.js';
import { initCut } from './tabs/cut.js';
import { initExportExcel } from './export/excel.js';
import { initExportFiles } from './export/files.js';
import { initFilm } from './tabs/film.js';
import { initGuest } from './links/guest.js';
import { initHoles } from './tabs/holes.js';
import { initLink } from './links/link.js';
import { initModelCardEvents } from './model/card-events.js';
import { initModelGroups } from './model/groups.js';
import { initModelTools } from './model/tools.js';
import { initPartCard } from './links/part-card.js';
import { initRoute } from './links/route.js';
import { initSearch } from './links/search.js';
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
