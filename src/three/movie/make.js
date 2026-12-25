/* Создание фильма: порядок запуска модулей */
import { cutFrame } from './single/cut-frame.js';
import { drillFrame } from './single/drill-frame.js';
import { frame } from './frame/frame.js';
import { load } from './load/load.js';
import { initMotion } from './frame/motion.js';
import { initSaw } from './single/saw.js';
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
