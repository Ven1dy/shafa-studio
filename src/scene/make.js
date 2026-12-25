/* Создание сцены: порядок запуска модулей */
import { initBoom, burst } from './boom.js';
import { initCamera, focus } from './camera.js';
import { initClick } from './click.js';
import { initCompare } from './compare.js';
import { VIEWS } from './config.js';
import { initCut } from './cut.js';
import { initDoors, sync } from './doors.js';
import { initHover } from './hover.js';
import { initLight } from './light.js';
import { draw } from './loop.js';
import { initMaterials } from './materials.js';
import { initPaint, wear } from './paint.js';
import { place } from './place.js';
import { initPointer } from './pointer.js';
import { initQuality, PH } from './quality.js';
import { rebuild } from './rebuild.js';
import { initRender } from './render.js';
import { initResize } from './resize.js';
import { mark, apply } from './select.js';
import { initShelvesButtons } from './shelves/buttons.js';
import { initShelvesKeys } from './shelves/keys.js';
import { initShelvesMode } from './shelves/mode.js';
import { initShelvesPointer } from './shelves/pointer.js';
import { initShelvesView } from './shelves/view.js';
import { rememberStage, restoreStage } from './shot-keep.js';
import { photo, poseStage, pickParts } from './shot.js';
import { initStage, tint, hidden, open, vis, C, R, S } from './stage.js';
import { initStart } from './start.js';
import { state } from './state.js';
import { initTags } from './tags.js';
import { initTape } from './tape.js';
import { initTools, tool, IS } from './tools.js';
import { initViews, go } from './views.js';
import { initWalkInput } from './walk-input.js';

/* Создает сцену и возвращает команды для нее. null, если нет WebGL */
export function make() {
  if (initStage() === false) return null;
  initMaterials();
  initPointer();
  initTape();
  initHover();
  initRender();
  initQuality();
  initTags();
  initCamera();
  initClick();
  initViews();
  initDoors();
  initBoom();
  initResize();
  initCut();
  initPaint();
  initCompare();
  initWalkInput();
  initLight();
  initShelvesView();
  initShelvesPointer();
  initShelvesKeys();
  initShelvesButtons();
  initShelvesMode();
  initTools();
  initStart();
  return {
    tool,
    burst,
    is: k => IS[k](),
    focus,
    paint(k, v) {
      wear({ [k]: v }, true);
    },
    tint: k => tint[k],
    get hidden() {
      return hidden.size;
    },
    hide() {
      if (state.sel) {
        state.sel.forEach(m => hidden.add(m));
        mark(null);
      }
    },
    unhide() {
      hidden.clear();
      apply();
      draw();
    },
    key(c) {
      if (state.edit) {
        if (c === 'Escape') tool('shelf', false);
      } else if (c === 'Escape') {
        if (state.tape && state.tape.p.length) {
          state.tape.p = [];
          state.tape.h = null;
          draw();
        } else if (state.tape) tool('tape', false);
        else if (state.boom && !state.sel) burst();
        else {
          mark(null);
          state.onPick(null);
        }
      } else {
        const v = VIEWS[+c - 1];
        if (v) go(v);
      }
    },
    photo,
    wear,
    get led() {
      return state.ledG.len;
    },
    get eye() {
      return state.walk && [state.walk.x, state.walk.z].map(Math.round);
    },
    get acc() {
      return state.acc;
    },
    rebuild,
    mark,
    apply,
    draw,
    open,
    sync,
    get items() {
      return state.items;
    },
    vis,
    // снимок для альбома: вид, доли открытия, разборка
    shot(name, w, h, o) {
      o = o || {};
      const { keep, v } = rememberStage(name);
      const { led0, ed0 } = poseStage(w, h, o, v);
      const pk = pickParts(o);
      apply();
      place();
      if (PH && state.slow < 6) {
        PH.begin(w, h);
        for (let i = 0; i < (o.n || 128); i++) PH.sample(C);
        PH.present(1);
      } else R.render(S, C);
      const u = R.domElement.toDataURL('image/jpeg', 0.9);
      restoreStage(keep, led0, ed0, pk);
      return u;
    },
  };
}
