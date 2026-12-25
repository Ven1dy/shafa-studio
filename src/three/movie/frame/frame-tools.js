/* Кадр фильма: сверла, фурнитура, крепеж */
import { FX } from '../../../base/fx/index.js';
import { hash, ez, cl } from '../../../base/fx/math.js';
import { opened } from './motion.js';
import { ZERO, m4, v1, v2, P, fin, v3, K } from '../scene.js';
import { state } from '../state.js';
import { TL, PI, back } from '../timeline.js';

/* Отверстия и сверла. Возвращает число просверленных */
export function frameHoles(t) {
  // отверстия и сверла
  const hv = t >= TL[4] && t < TL[7];
  state.L.disc.visible = hv;
  state.L.bits.visible = state.L.chuck.visible = t >= TL[4] && t < TL[5] + 0.3;
  let nh = 0,
    ib = 0;
  if (t >= TL[4])
    state.L.holes.forEach((h, j) => {
      const a = t - h.t,
        it = state.L.X[h.i];
      if (a >= 0) nh++;
      if (!hv) return;
      if (a < 0 || t > it.ts + 0.9) state.L.disc.setMatrixAt(j, ZERO);
      else {
        const pop = 1 + 2.4 * Math.exp(-a * 7),
          r = Math.max(h.h.d / 2, 7) * pop;
        m4.compose(h.p, h.q, v1.set(r, 1.4, r)).premultiply(it.m.matrix);
        state.L.disc.setMatrixAt(j, m4);
      }
      if (Math.abs(a) < 0.24 && ib < state.L.NB && state.L.bits.visible) {
        const k = Math.abs(a) / 0.24,
          d = 6 + 230 * k * k,
          s = Math.max(1, h.h.d / 14);
        m4.compose(v1.copy(h.p).add(v2.copy(h.out).multiplyScalar(d)), h.q, v2.set(s, 1, s)).premultiply(it.m.matrix);
        state.L.bits.setMatrixAt(ib, m4);
        state.L.chuck.setMatrixAt(ib++, m4);
      }
      if (a > 0 && a < 0.4) {
        v1.copy(h.p).applyMatrix4(it.m.matrix);
        const k = 1 - a / 0.4;
        P.add(v1.x, v1.y, v1.z, 120 * k, k, k * 0.6, k * 0.25);
        for (let i = 0; i < 4; i++) {
          const g = hash(j * 5 + i) * 2 * PI,
            rr = 260 * a;
          P.add(
            v1.x + Math.cos(g) * rr,
            v1.y + (600 * hash(j + i * 3) * a - 1500 * a * a) * (h.out.y < -5 ? -1 : 1),
            v1.z + Math.sin(g) * rr,
            17,
            k,
            k * 0.7,
            k * 0.35,
          );
        }
      }
    });
  if (hv) fin(state.L.disc);
  if (state.L.bits.visible) {
    for (let j = ib; j < state.L.NB; j++) {
      state.L.bits.setMatrixAt(j, ZERO);
      state.L.chuck.setMatrixAt(j, ZERO);
    }
    fin(state.L.bits);
    fin(state.L.chuck);
  }
  return nh;
}

/* Фурнитура, вещи и крепеж */
export function frameExtras(t, pm) {
  // ручки, опоры, вещи
  for (const m of state.L.ext) {
    const u = m.userData,
      a = t < TL[2] ? 1 - ez((t - TL[1] - 3) / 0.5) : ez((t - TL[6] + 1.2) / 0.8);
    m.visible = a > 0.01;
    if (!m.visible) continue;
    m.scale.setScalar(a);
    if (t < TL[2]) {
      m.position.copy(u.c).lerp(u.bp, FX.part(cl((t - TL[1]) / 2.9), u.lag));
      m.quaternion.identity();
    } else if (t < TL[8]) {
      m.position.copy(u.b2).lerp(u.c, ez((t - u.ts) / 0.95));
      m.quaternion.identity();
    } else opened(u.mv, u.c, t, m.position, m.quaternion);
  }
  state.L.things.forEach((m, i) => {
    const a = t - TL[8] - 0.5 - i * 0.028;
    m.visible = a > 0;
    if (!m.visible) return;
    const u = m.userData;
    m.scale.setScalar(Math.max(0.01, back(a / 0.5)));
    opened(u.q.move, v3.set(...u.c), t, m.position, m.quaternion);
    m.scale.y = Math.max(0.01, back(a / 0.5));
  });
  // крепеж входит на своих местах
  if (K.pins.visible)
    for (const m of pm) {
      const u = m.userData,
        a = t - state.L.st[u.s][0] - 0.75;
      m.visible = a > 0 && a < 1.1;
      if (!m.visible) continue;
      const e = 1 - ez(a / 0.5);
      m.position.set(u.p[0] + u.f[0] * e * 1.6, u.p[1] + u.f[1] * e * 1.6, u.p[2] + u.f[2] * e * 1.6);
    }
}
