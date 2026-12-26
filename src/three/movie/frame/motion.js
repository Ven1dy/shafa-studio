/* Положение каждой детали в момент времени */
import { FX } from '../../../base/fx/index.js';
import { cl, ez } from '../../../base/fx/math.js';
import { UP, q2, V, e1 } from '../scene.js';
import { state } from '../state.js';
import { CUT0, CUTD, TL, back, FLIP, PI, mix } from '../timeline.js';

export const prog = (o, t) => {
  const x = Math.pow(cl((t - CUT0) / CUTD), 1.45) * o.cum[o.cum.length - 1],
    n = o.cum.length - 1;
  if (!n || t >= CUT0 + CUTD) return n; // без резов остается деталь размером с обрезок
  let j = 0;
  while (j < n - 1 && o.cum[j + 1] <= x) j++;
  return j + cl((x - o.cum[j]) / (o.cum[j + 1] - o.cum[j]));
};

const doorK = t => ez((t - TL[8]) / 1.7) * (1 - ez((t - TL[9]) / 1.7));
const drawK = (t, i) => ez((t - TL[8] - 1.9 - i * 0.17) / 0.9) * (1 - ez((t - TL[8] - 6.8 - i * 0.1) / 0.9));

// двери и ящики: k - доля открытия
export function opened(mv, c, t, p, q) {
  p.copy(c);
  q.identity();
  if (!mv || t < TL[8] || mv.id === 'n') return;
  if (mv.t === 'door') {
    const a = -mv.dir * doorK(t) * 1.6,
      dx = c.x - mv.px;
    p.set(mv.px + dx * Math.cos(a) + c.z * Math.sin(a), c.y, -dx * Math.sin(a) + c.z * Math.cos(a));
    q.setFromAxisAngle(UP, a);
  } else p.x += mv.dir * 300 * drawK(t, state.L.dr.indexOf(mv.id));
}

/* Положение детали в момент t */
function nest(it, t, p, q) {
  const o = it.o,
    e = ez((t - TL[3]) / 1.5),
    sc = 1 + 0.11 * e;
  p.copy(it.np);
  p.x = o.cx + (p.x - o.cx) * sc;
  p.z = o.cz + (p.z - o.cz) * sc;
  p.y += 130 * back((t - it.td) / 0.55) * (t > it.td ? 1 : 0) + 190 * e;
  q.copy(it.nq);
  if (it.flip) {
    const f = ez((t - FLIP - it.sg * 0.55) / 1);
    p.y += Math.sin(PI * f) * (it.hw + 90);
    if (f > 0) q.premultiply(q2.setFromAxisAngle(it.fa, PI * f));
  }
}

export let p0;
export let qa;
let qb;
const CX = 825;
const CZ = -200;

export function pose(it, t, p, q) {
  if (t < TL[2]) {
    const k = FX.part(cl((t - TL[1]) / 2.9), it.lag),
      w = Math.sin(PI * k) * it.tw;
    p.copy(it.c).lerp(it.bp, k);
    p.y += Math.abs(w) * 260;
    q.setFromEuler(e1.set(w * 0.5, 0, w));
    const e = ez((t - TL[1] - 3.2 - it.sg * 1.3) / 2.3);
    if (e > 0) {
      p.lerp(it.np, e);
      p.y += Math.sin(PI * e) * 900;
      q.slerp(it.nq, e);
    }
    return;
  }
  if (t < TL[5]) {
    nest(it, t, p, q);
    return;
  }
  if (t < TL[6]) {
    nest(it, TL[5], p, q);
    const e = ez((t - TL[5] - it.sg * 1.5) / 3.9);
    if (e <= 0) return;
    const a0 = Math.atan2(p.z - CZ, p.x - CX),
      r0 = Math.hypot(p.z - CZ, p.x - CX),
      a1 = Math.atan2(it.b2.z - CZ, it.b2.x - CX),
      r1 = Math.hypot(it.b2.z - CZ, it.b2.x - CX);
    let da = a1 - a0;
    while (da < PI * 0.55) da += 2 * PI;
    const a = a0 + da * e,
      r = mix(r0, r1, e) * (1 - 0.25 * Math.sin(PI * e));
    p.set(CX + r * Math.cos(a), mix(p.y, it.b2.y, e) + Math.sin(PI * e) * (500 + 1500 * it.sg), CZ + r * Math.sin(a));
    q.slerp(qb.identity(), e);
    return;
  }
  if (t < TL[8]) {
    const e = ez((t - it.ts) / 0.95);
    p.copy(it.b2).lerp(it.c, e);
    p.y += Math.sin(t * 1.7 + it.sg * 6) * 14 * (1 - e) * ez((t - TL[6]) / 0.6);
    q.identity();
    return;
  }
  opened(it.mv, it.c, t, p, q);
}

export function initMotion() {
  p0 = V();
  const p2 = V();
  qa = new THREE.Quaternion();
  qb = new THREE.Quaternion();
}
