/* Отрезки и главы анимации по времени */
import { WC } from '../../core/calc/index.js';
import { state } from './state.js';
import { STEPS } from './steps.js';
import { Movie } from '../movie/index.js';

export function build() {
  state.segs = [];
  state.chaps = [];
  state.total = 0;
  const seg = (o, d) => {
      o.t0 = state.total;
      o.dur = d;
      state.segs.push(o);
      state.total += d;
    },
    chap = (ph, t, x) => state.chaps.push(Object.assign({ ph, t, t0: state.total }, x));
  for (const k of WC.MK)
    state.sheets[k].forEach((s, i) => {
      chap(0, `${WC.MAT[k].short}, лист ${i + 1}`, { k, i });
      const o = { ph: 0, k, i, s, ch: state.chaps.length - 1 };
      seg(Object.assign({ c: -1 }, o), 0.9);
      s.cuts.forEach((c, j) => seg(Object.assign({ c: j }, o), 0.28 + c.len / 2600));
      seg(Object.assign({ c: s.cuts.length }, o), 1.4);
    });
  for (const v of state.b.variants.filter(v => v.holes.length)) {
    chap(1, `№${v.n} ${v.name}${v.tag ? ', ' + v.tag : ''}`, { v });
    const ord = v.holes
      .map((h, i) => [h, i])
      .sort(
        (p, q) =>
          (p[0].f === 2) - (q[0].f === 2) ||
          !p[0].f - !q[0].f ||
          (p[0].side || '').localeCompare(q[0].side || '') ||
          p[0].kind.localeCompare(q[0].kind) ||
          p[0].u - q[0].u ||
          p[0].v - q[0].v,
      );
    const o = { ph: 1, v, ord, ch: state.chaps.length - 1 };
    seg(Object.assign({ c: -1 }, o), 0.9);
    ord.forEach((h, j) => {
      if (h[0].f === 2 && (!j || ord[j - 1][0].f !== 2)) seg(Object.assign({ c: j, flip: 1 }, o), 0.9);
      seg(Object.assign({ c: j }, o), 0.26);
    });
    seg(Object.assign({ c: ord.length }, o), 0.7);
  }
  STEPS.forEach((s, i) => {
    chap(2, s.t, { i });
    seg({ ph: 2, i, ch: state.chaps.length - 1 }, s.demo ? 8 : 5.2);
  });
  state.det = state.total;
  if (can())
    Movie.NAMES.forEach((t, i) => {
      chap(3, t, { i });
      seg({ ph: 3, i, ch: state.chaps.length - 1 }, Movie.TL[i + 1] - Movie.TL[i]);
    });
}

let gl = null;

export const can = () => {
  if (gl === null) {
    gl = false;
    try {
      gl = !!(window.THREE && THREE.OrbitControls && Movie && document.createElement('canvas').getContext('webgl'));
    } catch (e) {}
  }
  return gl;
};

export const inMv = () => state.det > 0 && state.time >= state.det && state.total > state.det;
export const rng = () => (inMv() ? [state.det, state.total] : [0, state.det]);

/* ---------- плеер ---------- */
export const segAt = t => {
  let a = 0,
    z = state.segs.length - 1;
  while (a < z) {
    const m = (a + z + 1) >> 1;
    if (state.segs[m].t0 <= t) a = m;
    else z = m - 1;
  }
  return state.segs[a];
};
