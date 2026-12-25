/* Рендер, сцена, камера и управление мышью */
import { $ } from '../../../base/lib/dom.js';
import { LAY } from '../config.js';

export const st = $('stage');
export let R;
export let S;
export let C;
export let O;
export let vis = {};
export let open = {};
export let hidden = new Set();
export let tint = {};

export function initStage() {
  try {
    R = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: false });
  } catch (e) {
    $('wait').textContent = 'Браузер не показывает 3D (нет WebGL). Остальные вкладки работают.';
    return false;
  }
  $('wait').remove();
  st.prepend(R.domElement);
  R.setPixelRatio(Math.min(devicePixelRatio, 2));
  S = new THREE.Scene();
  C = new THREE.PerspectiveCamera(38, 1, 50, 30000);
  O = new THREE.OrbitControls(C, R.domElement);
  O.enableDamping = !matchMedia('(prefers-reduced-motion:reduce)').matches;
  O.dampingFactor = 0.16;
  O.minDistance = 350;
  O.maxDistance = 16000;
  O.maxPolarAngle = 1.62;
  for (const l of LAY) vis[l[0]] = true;
}
