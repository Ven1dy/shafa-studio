/* Размер холста и фон */
import { FX } from '../../../base/fx/index.js';
import { calm } from '../../../base/lib/dom.js';
import { to } from '../input/camera.js';
import { draw } from './loop.js';
import { tone } from './render.js';
import { st, R, C, O } from './stage.js';
import { state } from '../state.js';
import { go } from '../input/views.js';

export const bg = () => {
  state.dayBg = new THREE.Color(getComputedStyle(st).backgroundColor).lerp(new THREE.Color(0x1d1a18), FX.ez(state.ev));
  tone();
  draw();
};

let first = true;

export const size = () => {
  const w = st.clientWidth,
    h = st.clientHeight;
  if (!w || !h) return;
  R.setSize(w, h, false);
  C.aspect = w / h;
  C.updateProjectionMatrix();
  if (first) {
    first = false;
    bg();
    if (!state.walk) go(state.view, true);
    if (!calm.matches && !state.walk) {
      state.dis = 1;
      tone();
      const p = C.position.clone(),
        t = O.target.clone();
      C.position.copy(t).add(
        p
          .clone()
          .sub(t)
          .applyAxisAngle(new THREE.Vector3(0, 1, 0), -0.42)
          .multiplyScalar(1.22),
      );
      to(p, t, false, 2100);
    }
  }
  draw();
};

export let ro;

export function initResize() {
  new MutationObserver(bg).observe(document.documentElement, { attributes: true });
  matchMedia('(prefers-color-scheme:dark)').addEventListener('change', bg);
  ro = new ResizeObserver(size);
}
