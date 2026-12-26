/* Перелет камеры и подлет к выбранным деталям */
import { calm } from '../../../base/lib/dom.js';
import { draw } from '../render/loop.js';
import { root } from '../render/materials.js';
import { cv } from './pointer.js';
import { C, O } from '../render/stage.js';
import { state } from '../state.js';

// подлет к выбранным деталям
export function focus() {
  const l = state.sel || [];
  if (!l.length || state.walk) return;
  root.updateMatrixWorld(true);
  const B = new THREE.Box3();
  l.forEach(m => B.expandByObject(m));
  const t = B.getCenter(new THREE.Vector3()),
    r = B.getSize(new THREE.Vector3()).length(),
    d = C.position.clone().sub(O.target).normalize();
  if (d.y < 0.12) d.y = 0.12;
  to(t.clone().add(d.normalize().multiplyScalar(Math.max(700, r * 1.75 * (C.aspect < 1 ? 1.5 : 1)))), t);
}

// положение камеры и точка взгляда после текущего перелета, без перелета - текущие
export const aim = () =>
  state.fly ? [state.fly.p1.clone(), state.fly.t1.clone()] : [C.position.clone(), O.target.clone()];

export function to(p, t, now, dur) {
  if (now || calm.matches) {
    state.fly = null;
    C.position.copy(p);
    O.target.copy(t);
    O.update();
  } else state.fly = { p0: C.position.clone(), t0: O.target.clone(), p1: p, t1: t, d: dur || 700 };
  draw();
}

export function initCamera() {
  cv.addEventListener('dblclick', () => {
    if (!state.tape && !state.edit && !state.load) focus();
  });
}
