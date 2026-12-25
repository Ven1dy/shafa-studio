/* Кадр фильма: листы, детали, кромка */
import { cl, hash } from '../../../base/fx/math.js';
import { prog, pose, p0, qa } from './motion.js';
import { P, ZERO, col, m5, v3, q1, v1, v2, m4, fin } from '../scene.js';
import { sparks } from './sparks.js';
import { state } from '../state.js';
import { TL, CUT0, CUTD } from '../timeline.js';

/* Листы, пилы и вспышка при разделении */
export function frameSheets(t) {
  // листы
  const cut = t >= TL[2] - 0.02 && t < TL[3] + 1.2;
  for (const o of state.L.bs) {
    o.set(t < CUT0 ? -1 : prog(o, t), cut ? cl((t - TL[3]) / 1.1) : 1, t);
    if (cut && t > CUT0 && t < CUT0 + CUTD)
      sparks(
        a => (t - a > CUT0 ? o.pos(prog(o, t - a)) : null),
        t,
        o.cx,
        o.cz,
        o === state.L.bs[1] ? 90 : 36,
        o === state.L.bs[1] ? 150 : 70,
        26,
      );
  }
  // вспышка: детали стали целыми листами
  const fl = cl((t - TL[2] + 0.02) / 0.7);
  if (t >= TL[2] - 0.02 && fl < 1)
    for (const o of state.L.bs)
      for (let j = 0; j < 40; j++) {
        const x = hash(j * 1.3 + o.cx),
          z = hash(j * 2.9 + 4),
          a = 1 - fl;
        P.add(
          o.cx + (x - 0.5) * o.m.L,
          o.top + 20 + 300 * fl * hash(j),
          o.cz + (z - 0.5) * o.m.W,
          90,
          a * 0.9,
          a * 0.5,
          a * 0.18,
        );
      }
}

/* Детали: положение, след и искры при стыковке */
export function frameParts(t) {
  // детали
  for (const it of state.L.X) {
    const m = it.m;
    m.visible = !(t >= TL[2] - 0.02 && t < it.td);
    m.scale.set(1, 1, 1);
    if (!m.visible) {
      m.matrix.copy(ZERO);
      continue;
    }
    pose(it, t, m.position, m.quaternion);
    m.updateMatrix();
    if (t >= TL[2] && t < TL[3]) {
      const a = t - it.td;
      if (a < 0.5)
        for (let j = 0; j < 5; j++) {
          const k = 1 - a / 0.5;
          P.add(
            it.np.x + (hash(j + it.sg * 50) - 0.5) * it.a.l * (it.fa.x || 0.3),
            m.position.y + 20 + a * 200 * hash(j * 7),
            it.np.z + (hash(j * 5 + it.sg) - 0.5) * it.a.w,
            60,
            k * 0.8,
            k * 0.45,
            k * 0.15,
          );
        }
    }
    if ((t > TL[5] && t < TL[6]) || (t > TL[1] + 3.2 && t < TL[2]))
      for (let j = 1; j < 8; j++) {
        pose(it, t - j * 0.045, p0, qa);
        if (p0.distanceToSquared(m.position) < 900) break;
        const k = 1 - j / 8;
        P.add(p0.x, p0.y, p0.z, 46 * k + 12, k * 0.5, k * 0.3, k * 0.12);
      }
    if (t >= TL[6] && t < TL[7] + 1) {
      const a = t - it.ts - 0.85;
      if (a > 0 && a < 0.45)
        for (let j = 0; j < 7; j++) {
          const k = 1 - a / 0.45,
            x = i => hash(j * (i + 2.3) + it.sg * 90) - 0.5;
          P.add(
            it.c.x + x(1) * it.q.box[3] * 1.04,
            it.c.y + x(2) * it.q.box[4] * 1.04,
            it.c.z + x(3) * it.q.box[5] * 1.04 + a * 120,
            44 * k + 10,
            k,
            k * 0.62,
            k * 0.25,
          );
        }
    }
  }
}

/* Кромка. Возвращает длину наклеенной кромки, мм */
export function frameEdges(t) {
  // кромка
  const eb = t >= TL[3] && t < TL[6] + 2;
  state.L.band.visible = eb;
  let mm = 0;
  if (eb || t >= TL[6])
    state.L.strips.forEach((s, j) => {
      const r = cl((t - s.t0) / 0.75),
        it = state.L.X[s.i];
      mm += s.len * r;
      if (!eb) return;
      if (r <= 0 || !it.m.visible || t > it.ts + 0.6) {
        state.L.band.setMatrixAt(j, ZERO);
        state.L.band.setColorAt(j, col.setRGB(0, 0, 0));
        return;
      }
      const h = Math.exp(-Math.max(0, t - s.t0 - 0.7) * 1.5),
        w = 3.4;
      m5.makeBasis(s.al, s.n, v3.copy(s.al).cross(s.n));
      q1.setFromRotationMatrix(m5);
      v1.copy(s.al)
        .multiplyScalar((-s.len / 2) * (1 - r))
        .add(v2.copy(s.cr).multiplyScalar(s.off + ((Math.sign(s.off) * w) / 2) * h));
      m4.compose(v1, q1, v2.set(s.len * r, s.t * 0.98, w * h + 0.6));
      m4.premultiply(it.m.matrix);
      state.L.band.setMatrixAt(j, m4);
      const B = it.q.mat === 'F' ? [0.82, 0.68, 0.52] : it.q.mat === 'D' ? [0.05, 0.03, 0.02] : [0.12, 0.12, 0.12];
      state.L.band.setColorAt(j, col.setRGB(B[0] + 1.4 * h, B[1] + 0.5 * h, B[2] + 0.1 * h));
      if (r < 1) {
        v1.copy(s.al)
          .multiplyScalar(-s.len / 2 + s.len * r)
          .add(v2.copy(s.cr).multiplyScalar(s.off))
          .applyMatrix4(it.m.matrix);
        P.add(v1.x, v1.y, v1.z, 130, 1, 0.5, 0.14);
      }
    });
  if (eb) fin(state.L.band);
  return mm;
}
