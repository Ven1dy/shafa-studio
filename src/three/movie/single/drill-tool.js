/* Движение сверла и стружка */
import { ez, cl, hash } from '../../../base/fx/math.js';
import { v1, v2, UP, v3, q1, P, K, V } from '../scene.js';
import { state } from '../state.js';
import { PI } from '../timeline.js';

/* Сверло у отверстия и стружка */
export function moveDrill({ g, t, h, du, r0 }) {
  if (h && !g.flip) {
    const pr = state.O.hs[g.c - 1] && state.O.hs[g.c - 1].h.f === h.h.f ? state.O.hs[g.c - 1] : h,
      e = ez(du / 0.42),
      k = cl((du - 0.42) / 0.58),
      dep = Math.min(h.h.t, 60) * Math.sin(PI * k),
      len = (h.h.d > 12 ? 40 : 62) * state.O.s,
      gap = 26 * state.O.s;
    v1.copy(pr.p).lerp(h.p, e);
    v2.copy(pr.out).lerp(h.out, e).normalize();
    state.O.tool.position.copy(v1).addScaledVector(v2, gap * (1 - Math.sin(PI * k)) - dep);
    state.O.tool.quaternion.setFromUnitVectors(UP, v2);
    state.O.bit.scale.set(Math.max(h.h.d / 2, r0 * 0.5), len, Math.max(h.h.d / 2, r0 * 0.5));
    state.O.bit.position.y = len / 2;
    state.O.hd.position.y = len;
    state.O.hd.scale.setScalar(state.O.s);
    state.O.bit.rotation.y = t * 60;
    if (k > 0.1 && k < 1) {
      v3.copy(h.p).applyMatrix4(state.O.pg.matrix);
      const n = v2.copy(h.out).applyQuaternion(q1.setFromEuler(state.O.pg.rotation));
      for (let i = 0; i < 26; i++) {
        const a = (hash(i * 3 + g.c) + k * 1.6) % 1,
          an = hash(i + g.c * 7) * 2 * PI,
          rr = 46 * state.O.s * a,
          w = 1 - a;
        P.add(
          v3.x + Math.cos(an) * rr + n.x * 60 * a,
          v3.y + n.y * 90 * state.O.s * a * w + 10 * a,
          v3.z + Math.sin(an) * rr + n.z * 60 * a,
          7 * state.O.s,
          w,
          w * 0.68,
          w * 0.34,
        );
      }
      P.add(v3.x, v3.y, v3.z, 120 * state.O.s * Math.sin(PI * k), 0.8, 0.4, 0.12);
    }
  }
}

/* Камера плавно ведет место сверления */
export function followDrill({ g, v, id, Y, du }) {
  // камера плавно ведет место сверления
  let sx = 0,
    sz = 0,
    sw = 1e-4;
  state.O.hs.forEach((x, i) => {
    const w = Math.exp(-((((i - g.c - du) * 0.26) / 0.8) ** 2));
    sx += x.p.x * w;
    sz += x.p.z * w;
    sw += w;
  });
  const kx = v.L > 700 ? 0.72 : 0.2,
    tx = 825 + (sx / sw) * kx,
    tz = 200 + (sz / sw) * 0.2,
    d = state.O.z * 1.5;
  K.look(V(tx + d * 0.22, Y + d * 0.74, tz + d * 0.66), V(tx, Y - 10, tz), 'dr' + id);
}
