/* Альбом чертежей и бирки */
import { seen } from './book/base.js';
import { to } from './book/fly.js';
import { initBookPeek } from './book/peek.js';
import { initBookPointer } from './book/pointer.js';
import { closeBook } from './book/render.js';
import { initBookWheel } from './book/wheel.js';
import { initDock, stop } from './tools/dock.js';
import { initInkDraw } from './ink/draw.js';
import { initJump } from './tools/jump.js';
import { initKeys, openDoc, pickDoc } from './tools/keys.js';
import { flat } from './model3d.js';
import { initRibbon, readRibbon } from './tools/ribbon.js';
import { initShow, show } from './show.js';
import { initStamps } from './tools/stamps.js';
import { state } from './state.js';
import { wall } from './wall/fill.js';
import { initWallSearch } from './wall/search.js';
import { $ } from '../../base/lib/dom.js';
import { Store } from '../../base/store/index.js';

/* Собранные документы больше не действуют: при следующем показе они собираются заново */
function reset() {
  state.name = state.D.name();
  stop();
  closeBook();
  flat();
  state.trail = [];
  $('kUndo').disabled = true;
  state.draws = null;
  state.dirty = { a: true, l: true };
  $('pages').innerHTML = '';
  state.wallFor = null;
  wall.hidden = true;
}

/* Проект переименован или открыт другой: название стоит на титуле, в колонтитулах и на бирках */
function renamed() {
  if (!state.D || state.D.name() === state.name) return;
  reset();
  if (!$('p-album').hidden) show();
}

/* Открыт другой проект: альбом начинается с титула, у страниц снова есть анимация первого показа */
function opened() {
  openDoc('a');
  for (const d in seen) seen[d].clear();
  readRibbon();
}

export const Album = {
  /* d.name() - название проекта, пустая строка - подписи первого проекта */
  set(d) {
    state.D = d;
    reset();
  },
  get pages() {
    return state.pages;
  },
  get at() {
    return state.s;
  },
  get busy() {
    return !!state.fl;
  },
  to,
  /* Страница альбома по ссылке: номер относится к альбому, поэтому открытые бирки сменяются альбомом */
  page(n) {
    if (state.doc !== 'a') pickDoc('a');
    to(n);
  },
  show,
  doc: pickDoc,
};

export function initAlbum() {
  initBookPeek();
  initBookPointer();
  initBookWheel();
  initJump();
  initStamps();
  initInkDraw();
  initRibbon();
  initWallSearch();
  initDock();
  initKeys();
  initShow();
  Store.on(why => {
    if (why === 'open') opened();
    renamed();
  });
}
