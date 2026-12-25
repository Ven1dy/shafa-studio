/* Оси детали и место отверстия */
import { Draw } from '../../../view/draw/index.js';
import { cl } from '../../../base/fx/math.js';
import { V, UP } from '../scene.js';
import { AX } from '../timeline.js';

/* оси детали в мире: u вдоль длины, v вдоль ширины, n - лицо чертежа */
const unitV = a => (a === 'd' ? V(0, 0, -1) : a === 'x' ? V(1, 0, 0) : V(0, 1, 0));

export function axes(q) {
  const u = unitV(q.ax[0]),
    v = unitV(q.ax[1]),
    n = u.clone().cross(v);
  return { u, v, n, l: q.box[3 + AX[q.ax[0]]], w: q.box[3 + AX[q.ax[1]]], t: Math.min(...q.box.slice(3)) };
}

export const basis = (u, v, n) => new THREE.Matrix4().makeBasis(u, v, n);
const SIDE = { u0: ['u', -1], u1: ['u', 1], v0: ['v', -1], v1: ['v', 1] };

// место отверстия в системе детали: точка на поверхности и направление наружу
export function spot(h, a) {
  const out =
    h.f === 1
      ? a.n.clone()
      : h.f === 2
        ? a.n.clone().negate()
        : a[SIDE[h.side][0]].clone().multiplyScalar(SIDE[h.side][1]);
  const p = a.u
    .clone()
    .multiplyScalar(cl(h.u, 0, a.l) - a.l / 2)
    .add(a.v.clone().multiplyScalar(cl(h.v, 0, a.w) - a.w / 2));
  if (h.f) p.add(out.clone().multiplyScalar(a.t / 2));
  return { p, out, q: new THREE.Quaternion().setFromUnitVectors(UP, out) };
}

export const kindOf = h => Draw.GR[h.kind];
