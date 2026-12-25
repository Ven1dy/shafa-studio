/* Режим цеха и поиск */
import { initFind } from './find.js';
import { plan } from './plan.js';
import { state } from './state.js';
import { initSteps, open } from './steps.js';

export const Shop = {
  init(h) {
    state.H = h;
  },
  open,
  plan,
};

export function initShop() {
  initSteps();
  initFind();
}
