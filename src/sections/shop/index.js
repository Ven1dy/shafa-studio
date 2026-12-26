/* Режим цеха и поиск */
import { initBuild, openBuild } from './build.js';
import { initDrill, openDrill } from './drill-mode.js';
import { initFind } from './find.js';
import { plan } from './plan.js';
import { state } from './state.js';
import { initSteps, open } from './steps.js';

export const Shop = {
  // обработчики режимов передаются отдельными вызовами
  init(h) {
    state.H = { ...state.H, ...h };
  },
  open,
  build: openBuild,
  openDrill,
  plan,
};

export function initShop() {
  initSteps();
  initBuild();
  initDrill();
  initFind();
}
