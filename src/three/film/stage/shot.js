/* Размер, фон и снимок шага для альбома */
import { focus } from './focus.js';
import { frame } from './frame3d.js';
import { load } from '../load.js';
import { render } from '../player.js';
import { R, C } from './stage.js';
import { state } from '../state.js';
import { STEPS } from '../steps.js';
import { $ } from '../../../base/lib/dom.js';

export const size = () => {
  const w = $('fstage').clientWidth,
    h = $('fstage').clientHeight;
  if (!w || !h) return;
  R.setSize(w, h, false);
  C.aspect = w / h;
  C.updateProjectionMatrix();
  render();
};

export let ro;

const bg = () => {
  state.dayBg = new THREE.Color(getComputedStyle($('stage')).backgroundColor);
};

/* mark - выделить детали шага */
export const shot = (i, w, h, mark) => {
  const pr = R.getPixelRatio(),
    as = C.aspect,
    bgw = state.dayBg,
    u0 = state.user;
  state.user = false;
  state.stepWas = -1;
  state.dayBg = new THREE.Color(0xd8d4cc);
  R.setPixelRatio(1);
  R.setSize(w, h, false);
  C.aspect = w / h;
  C.updateProjectionMatrix();
  const back = mark && focus(i);
  frame(i, STEPS[i].demo ? 0.5 : STEPS[i].via ? 0.97 : 0.9);
  const u = R.domElement.toDataURL('image/jpeg', 0.88);
  if (back) back();
  state.dayBg = bgw;
  R.setPixelRatio(pr);
  C.aspect = as;
  C.updateProjectionMatrix();
  state.user = u0;
  state.stepWas = -1;
  // раздел "Анимация" открыт под окном: холсту возвращается размер экрана
  if (mark) size();
  return u;
};

export function initShot() {
  ro = new ResizeObserver(size);
  bg();
  new MutationObserver(() => {
    bg();
    render();
  }).observe(document.documentElement, { attributes: true });
  matchMedia('(prefers-color-scheme:dark)').addEventListener('change', () => {
    bg();
    render();
  });
  load();
}
