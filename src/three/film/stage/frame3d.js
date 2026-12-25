/* Кадр сборки */
import { out, look } from './camera.js';
import { P, C, R, root, pins, mood, shadow } from './stage.js';
import { state } from '../state.js';
import { STEPS } from '../steps.js';
import { FX } from '../../../base/fx/index.js';

const ez = FX.ez;
const V3 = a => new THREE.Vector3(...a);

export const wrap = f => {
  state.busy = true;
  P.begin();
  const o = f();
  C.updateMatrixWorld();
  P.end(R, C);
  out();
  state.busy = false;
  return o;
};

function off(u, i, p) {
  // смещение детали на шаге i, доля p
  const h = STEPS[u.add].hold || [0, 0, 0];
  if (u.add === i) {
    const st = u.n > 1 ? ((u.k - 1) / u.n) * 0.3 : 0,
      e = 1 - ez((p - st) / 0.3);
    return h.map((v, k) => v + u.from[k] * e);
  }
  if (u.mv < 0 || u.mv > i) return h;
  if (u.mv < i) return [0, 0, 0];
  const via = STEPS[i].via,
    e = ez(p / 0.6);
  if (!via) return h.map(v => v * (1 - e));
  const x = via * (u.q.side ? -1 : 1),
    e1 = ez(p / 0.15),
    e2 = ez((p - 0.15) / 0.3),
    e3 = ez((p - 0.45) / 0.2);
  return [x * e1 * (1 - e3), h[1] * (1 - e2), h[2] * (1 - e2)];
}

export const frame = (i, p) =>
  wrap(() => {
    state.mv.lab.visible = state.mv.one.visible = false;
    root.visible = pins.visible = true;
    mood(0, 0);
    state.rm.furn.visible = false;
    shadow(4200);
    for (const m of state.ms) {
      const u = m.userData;
      m.scale.set(1, 1, 1);
      m.visible = u.add <= i;
      if (!m.visible) continue;
      const o = off(u, i, p);
      let x = u.c[0] + o[0],
        y = u.c[1] + o[1],
        z = u.c[2] + o[2],
        a = 0;
      const mv = u.q.move;
      if (STEPS[i].demo && mv && mv.id !== 'n') {
        const dk = ez(p / 0.22) * (1 - ez((p - 0.78) / 0.2)),
          wk = ez((p - 0.24) / 0.2) * (1 - ez((p - 0.56) / 0.2));
        if (mv.t === 'door') {
          a = -mv.dir * dk * 1.6;
          const dx = u.c[0] - mv.px;
          x = mv.px + dx * Math.cos(a) + u.c[2] * Math.sin(a);
          z = -dx * Math.sin(a) + u.c[2] * Math.cos(a);
        } else x += mv.dir * 300 * wk;
      }
      m.position.set(x, y, z);
      m.rotation.y = a;
    }
    for (const m of state.pm) {
      const u = m.userData;
      m.visible = u.s === i && p > 0.58 && p < 0.985;
      if (!m.visible) continue;
      const e = 1 - ez((p - 0.58) / 0.24),
        o = off(u.a, i, p);
      m.position.set(u.p[0] + o[0] + u.f[0] * e, u.p[1] + o[1] + u.f[1] * e, u.p[2] + o[2] + u.f[2] * e);
    }
    const c = STEPS[i].cam,
      q = STEPS[i - 1] ? STEPS[i - 1].cam : c,
      e = ez(p / 0.22);
    look(V3(q[0]).lerp(V3(c[0]), e), V3(q[1]).lerp(V3(c[1]), e), i);
  });
