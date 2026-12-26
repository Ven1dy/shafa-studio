/* Места хранения в 3D: выбор места мышью и пальцем, подсказка с названием */
import { WC } from '../../../core/calc/index.js';
import { tip } from '../input/hover.js';
import { cv, dn, hitAt, ray } from '../input/pointer.js';
import { state } from '../state.js';
import { toPlace } from './mode.js';
import { bounds } from './view.js';

/* Место, в которое луч входит раньше, чем в деталь. Луч попал в торец полки - место над ней */
function placeAt(hit) {
  const far = hit ? hit.distance + 1 : Infinity,
    point = new THREE.Vector3(),
    list = WC.places(state.b);
  let best = null,
    near = far;
  for (const p of list) {
    if (!ray.ray.intersectBox(bounds(p), point)) continue;
    const way = point.distanceTo(ray.ray.origin);
    if (way < near) [best, near] = [p, way];
  }
  if (best || !hit) return best;
  const q = hit.object.userData.q;
  if (q.move && q.move.t === 'drawer') return list.find(p => p.move && p.move.id === q.move.id);
  if (!['sh', 'sn', 'p2'].includes(q.code)) return null;
  const above = hit.point.clone().setY(q.box[1] + q.box[4] + 5);
  return list.find(p => bounds(p).expandByScalar(2).containsPoint(above));
}

export function initWherePick() {
  let last = null,
    frame = 0;
  cv.addEventListener('pointerup', e => {
    if (!state.where || !dn) return;
    if (Math.hypot(e.clientX - dn[0], e.clientY - dn[1]) > 8 || e.timeStamp - dn[2] > 600) return;
    const p = placeAt(hitAt(e));
    if (p) toPlace(p.id);
  });
  cv.addEventListener('pointermove', e => {
    if (!state.where || e.pointerType !== 'mouse' || e.buttons) return;
    last = e;
    frame ||= requestAnimationFrame(() => {
      frame = 0;
      if (state.where && last) tip(last, placeAt(hitAt(last)));
    });
  });
  cv.addEventListener('pointerleave', () => (last = null));
}
