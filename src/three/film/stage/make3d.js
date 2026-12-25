/* Создание 3D-сцены анимации: порядок запуска модулей */
import { initBridge, K } from '../bridge.js';
import { frame, wrap } from './frame3d.js';
import { load } from '../load.js';
import { initShot, shot, ro, size } from './shot.js';
import { initStage, R, C } from './stage.js';
import { state } from '../state.js';
import { $ } from '../../../base/lib/dom.js';

/* Создает 3D-сцену анимации. null, если нет WebGL */
export function make3d() {
  if (initStage() === false) return null;
  initBridge();
  initShot();
  return {
    shot,
    frame,
    load,
    movie: t =>
      wrap(() => {
        state.rm.furn.visible = true;
        return state.mv.frame(t);
      }),
    cut: (g, u) => wrap(() => state.mv.cut(g, u, state.time)),
    drill: (g, u) => wrap(() => state.mv.drill(g, u, state.time)),
    get marks() {
      return state.mv.marks;
    },
    // кадр фильма для записи в файл
    grab(t, w, h) {
      if (!K.hq) {
        K.hq = 1;
        ro.disconnect();
        R.setPixelRatio(1);
        R.setSize(w, h, false);
        C.aspect = w / h;
        C.updateProjectionMatrix();
      }
      state.user = false;
      const cap = wrap(() => {
        state.rm.furn.visible = true;
        return state.mv.frame(t);
      });
      return { c: R.domElement, cap };
    },
    start() {
      ro.observe($('fstage'));
      size();
    },
  };
}
