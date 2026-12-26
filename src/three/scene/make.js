/* Создание сцены: порядок запуска модулей */
import { initBoom, burst } from './parts/boom.js';
import { initCamera, focus } from './input/camera.js';
import { initClick } from './input/click.js';
import { initCompare } from './tools/compare.js';
import { initCut } from './tools/cut.js';
import { initDoors, sync } from './parts/doors.js';
import { initHover } from './input/hover.js';
import { key } from './input/keys.js';
import { initLight } from './render/light.js';
import { initLoadMode } from './load/mode.js';
import { initLoadView } from './load/view.js';
import { draw } from './render/loop.js';
import { initMaterials } from './render/materials.js';
import { initPaint, wear } from './tools/paint.js';
import { place } from './parts/place.js';
import { initPointer } from './input/pointer.js';
import { initQuality, PH } from './render/quality.js';
import { rebuild } from './parts/rebuild.js';
import { initRender } from './render/render.js';
import { initResize } from './render/resize.js';
import { mark, apply } from './input/select.js';
import { initShelvesButtons } from './shelves/buttons.js';
import { initShelvesKeys } from './shelves/keys.js';
import { initShelvesMode } from './shelves/mode.js';
import { initShelvesPointer } from './shelves/pointer.js';
import { initShelvesView } from './shelves/view.js';
import { rememberStage, restoreStage } from './render/shot-keep.js';
import { photo, poseStage, pickParts } from './render/shot.js';
import { initStage, tint, hidden, open, vis, C, R, S } from './render/stage.js';
import { initStart } from './start.js';
import { initSunBar } from './sun/bar.js';
import { initSun } from './sun/mode.js';
import { state } from './state.js';
import { initTags } from './tools/tags.js';
import { initTape } from './tools/tape.js';
import { initTools, tool, IS } from './tools/tools.js';
import { initViews } from './input/views.js';
import { initWalkInput } from './tools/walk-input.js';
import { toPlace } from './where/mode.js';
import { initWherePick } from './where/pick.js';
import { initWhereView } from './where/view.js';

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
  initSun();
  initSunBar();
  initShelvesView();
  initShelvesPointer();
  initShelvesKeys();
  initShelvesButtons();
  initShelvesMode();
  initLoadView();
  initLoadMode();
  initWhereView();
  initWherePick();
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
    key,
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
    toPlace,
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
