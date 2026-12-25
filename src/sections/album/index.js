/* Альбом чертежей и бирки */
import { to } from './book/fly.js';
import { initBookPeek } from './book/peek.js';
import { initBookPointer } from './book/pointer.js';
import { drop } from './book/render.js';
import { initBookWheel } from './book/wheel.js';
import { initDock, stop } from './tools/dock.js';
import { initInkDraw } from './ink/draw.js';
import { initJump } from './tools/jump.js';
import { initKeys, pickDoc } from './tools/keys.js';
import { flat } from './model3d.js';
import { initRibbon } from './tools/ribbon.js';
import { initShow, show } from './show.js';
import { initStamps } from './tools/stamps.js';
import { state } from './state.js';
import { wall } from './wall/fill.js';
import { initWallSearch } from './wall/search.js';
import { $ } from '../../base/lib/dom.js';

export const Album = {
  set(d) {
    state.D = d;
    stop();
    drop();
    flat();
    state.trail = [];
    $('kUndo').disabled = true;
    state.draws = null;
    clearTimeout(state.idle);
    state.peek = null;
    state.dirty = { a: true, l: true };
    $('pages').innerHTML = '';
    state.G = null;
    state.wallFor = null;
    wall.hidden = true;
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
}
