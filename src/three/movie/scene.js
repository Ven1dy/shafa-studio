/* Общие объекты фильма: векторы, группы, материалы, экземпляры */
import { WC } from '../../core/calc/index.js';

export let K;
export let M;
let S;
export let P;
export const V = (x, y, z) => new THREE.Vector3(x, y, z);
export let v1;
export let v2;
export let v3;
export let m4;
export let m5;
export let q1;
export let q2;
export let e1;
export let ZERO;
export let UP;
export let col;
export let lab;
export let one;
export let thk = k => WC.MAT[k].t || (k === 'H' ? 3 : 18);
export let dark;
export const hot = () => new THREE.MeshBasicMaterial({ color: 0xffffff });
export let line;
export let unit;

export const inst = (g, m, n, to) => {
  const i = new THREE.InstancedMesh(g, m, Math.max(1, n));
  i.frustumCulled = false;
  for (let k = 0; k < n; k++) i.setMatrixAt(k, ZERO);
  to.add(i);
  return i;
};

export const fin = i => {
  i.instanceMatrix.needsUpdate = true;
  if (i.instanceColor) i.instanceColor.needsUpdate = true;
};

export function initScene(K_) {
  K = K_;
  ({ M, S, P } = K);
  v1 = V();
  v2 = V();
  v3 = V();
  m4 = new THREE.Matrix4();
  m5 = new THREE.Matrix4();
  q1 = new THREE.Quaternion();
  q2 = new THREE.Quaternion();
  e1 = new THREE.Euler();
  ZERO = new THREE.Matrix4().makeScale(0, 0, 0);
  const ONE = V(1, 1, 1);
  UP = V(0, 1, 0);
  col = new THREE.Color();
  lab = new THREE.Group();
  one = new THREE.Group();
  S.add(lab, one);
  dark = new THREE.MeshBasicMaterial({ color: 0x0b0c0d });
  line = new THREE.LineBasicMaterial({ color: 0x120d0a, transparent: true, opacity: 0.55 });
  unit = new THREE.BoxGeometry(1, 1, 1);
}
