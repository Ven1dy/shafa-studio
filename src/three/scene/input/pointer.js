/* Поиск детали под указателем */
import { tip } from './hover.js';
import { gh, plane } from '../render/materials.js';
import { R, C } from '../render/stage.js';
import { state } from '../state.js';

export let ray;
export let cv;
export let dn = null;

// первая деталь под курсором с учетом разреза
export function hitAt(e, walls) {
  const r = cv.getBoundingClientRect();
  ray.setFromCamera(
    new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2),
    C,
  );
  const l = state.items.filter(m => m.visible && m.material !== gh),
    h = ray
      .intersectObjects(
        walls && state.rm.all.visible
          ? l.concat(state.rm.all.children.filter(q => q.isMesh && !q.material.transparent))
          : l,
      )
      .filter(h => h.object.isMesh && (!state.cut || plane.distanceToPoint(h.point) > -0.5))[0];
  if (!h) return null;
  if (
    state.cut &&
    h.face &&
    h.face.normal.clone().transformDirection(h.object.matrixWorld).dot(ray.ray.direction) > 0
  ) {
    const p = ray.ray.intersectPlane(plane, new THREE.Vector3());
    if (p) h.point = p;
  }
  return h;
}

export function initPointer() {
  ray = new THREE.Raycaster();
  cv = R.domElement;
  cv.addEventListener('pointerdown', e => {
    dn = [e.clientX, e.clientY, e.timeStamp];
    tip(null);
  });
}
