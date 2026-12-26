/* Разрез плоскостью */
import { $ } from '../../../base/lib/dom.js';
import { to } from '../input/camera.js';
import { draw } from '../render/loop.js';
import { plane, clipped } from '../render/materials.js';
import { mark, apply } from '../input/select.js';
import { C } from '../render/stage.js';
import { state } from '../state.js';

/* разрез плоскостью */
const CUT = {
  x: ['от левой стены', () => [state.b.W + 5, 5], 0.13, [5300, 1650, 900], [500, 1250, -450]],
  z: ['от фасада', () => [10, -1100], 0.3, [1500, 1700, 4700], [826, 1300, -400]],
  y: ['от пола', () => [state.b.p.H, 20], 0.6, [1500, 5200, 2600], [826, 700, -350]],
};

export function setPlane() {
  const [t, r] = CUT[state.cut.a],
    [p, q] = r(),
    v = p + (q - p) * state.cut.k;
  plane.normal.set(state.cut.a === 'x' ? -1 : 0, state.cut.a === 'y' ? -1 : 0, state.cut.a === 'z' ? -1 : 0);
  plane.constant = v;
  $('cutV').textContent = `${Math.max(0, Math.round(state.cut.a === 'z' ? -v : v))} мм ${t}`;
  $('cutK').value = Math.round(state.cut.k * 100);
  document
    .querySelectorAll('#cutbar [data-ax]')
    .forEach(x => x.setAttribute('aria-pressed', x.dataset.ax === state.cut.a));
}

export function setCut(a) {
  state.cut = a ? { a, k: CUT[a][2] } : null;
  if (state.cut) setPlane();
  for (const m of clipped) {
    m.clippingPlanes = state.cut ? [plane] : null;
    m.clipShadows = !!state.cut;
    if (m.isMeshStandardMaterial) {
      m.side = state.cut ? THREE.DoubleSide : THREE.FrontSide;
      m.shadowSide = THREE.BackSide;
    }
    m.needsUpdate = true;
  }
  if (state.sel) mark(state.sel, state.ghost);
  else apply();
}

export const lookCut = () => {
  const k = C.aspect < 1.25 ? Math.min(2, 1.3 / C.aspect) : 1,
    t = new THREE.Vector3(...CUT[state.cut.a][4]);
  to(new THREE.Vector3(...CUT[state.cut.a][3]).sub(t).multiplyScalar(k).add(t), t);
};

export function initCut() {
  // панель разреза скрыта, пока разрез выключен
  $('cutK').oninput = e => {
    if (!state.cut) return;
    state.cut.k = e.target.value / 100;
    setPlane();
    draw();
  };
  $('cutbar').onclick = e => {
    const a = e.target.dataset.ax;
    if (a && state.cut) {
      setCut(a);
      lookCut();
    }
  };
}
