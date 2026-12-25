/* Создание фильма: порядок запуска модулей */
import { cutFrame } from './cut-frame.js';
import { drillFrame } from './drill-frame.js';
import { frame } from './frame.js';
import { load } from './load.js';
import { initMotion } from './motion.js';
import { initSaw } from './saw.js';
import { initScene, lab, one } from './scene.js';
import { state } from './state.js';

/* K: сцена, камера, материалы и расчет, см. film/bridge.js */
export function make(K_) {
  initScene(K_);
  initSaw();
  initMotion();
  return {
    lab,
    one,
    load,
    frame,
    cut: cutFrame,
    drill: drillFrame,
    get marks() {
      return state.L;
    },
  };
}
