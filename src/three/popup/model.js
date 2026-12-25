/* Детали и плавный переход к нужному виду */
import { Film } from '../film/index.js';
import { calm } from '../../base/lib/dom.js';
import { Mats } from '../../view/mats/index.js';
import { draw } from './draw.js';
import { state } from './state.js';

const boxMat = q => {
  if (q.mat !== 'D') return state.X.M[q.mat];
  const t = ['x', 'y', 'd'].findIndex(a => !q.ax.includes(a));
  return [0, 0, 1, 1, 2, 2].map(i => (i === t || q.layer !== 'panel' ? state.X.M.D : state.X.M.black));
};

export function set(b) {
  // детали из расчета, тот же набор, что в 3D-модели
  state.X.items.forEach(m => {
    m.geometry.dispose();
    m.children[0].geometry.dispose();
    state.X.root.remove(m);
  });
  state.X.items = [];
  state.X.b = b;
  Mats.dress(state.X.M);
  const put = (q, mt) => {
    const { g, c } = Mats.geo(q),
      m = new THREE.Mesh(g, mt);
    m.castShadow = m.receiveShadow = true;
    m.add(new THREE.LineSegments(new THREE.EdgesGeometry(g), state.X.ln));
    m.userData = { q, c, mt, on: 1, at: q.n ? Film.STEPS.findIndex(s => s.add && s.add[q.code]) : -1 };
    state.X.items.push(m);
    state.X.root.add(m);
  };
  b.parts.forEach(q => put(q, boxMat(q)));
  const K = { handle: ['doors', 'black'], leg: ['korpus', 'black'], bar: ['korpus', 'steel'] };
  for (const e of b.m.extra)
    if (K[e.k]) put({ box: e.box, layer: K[e.k][0], move: e.move, mat: '', n: 0, id: -1 }, state.X.M[K[e.k][1]]);
  const door = Film.STEPS.findIndex(s => s.add && s.add.door);
  state.X.items.forEach(m => {
    const u = m.userData;
    if (!u.q.n) u.at = u.q.layer === 'doors' ? door : 0;
  });
  dress();
}

/* Что показывать для разворота: ids - выделенные детали, step - собрано до шага, clip - высота сечения, open - двери и ящики открыты */
export function ctx(w) {
  if (!state.X) return;
  state.X.want = Object.assign({ ids: null, step: -1, from: -1, clip: 0, open: false }, w);
  dress();
  tick();
}

export function dress() {
  const w = state.X.want;
  for (const m of state.X.items) {
    const u = m.userData,
      sel = state.X.mark
        ? u.q.n === state.X.mark
        : w.ids
          ? w.ids.has(u.q.id)
          : w.step >= 0 && u.at >= w.from && u.at <= w.step,
      faded = (state.X.mark || w.ids) && !sel;
    m.material = faded ? state.X.ghost : u.mt;
    m.children[0].material = sel ? state.X.hot : faded ? state.X.dim : state.X.ln;
    m.castShadow = !faded;
    u.to = w.step < 0 || u.at <= w.step ? 1 : 0;
  }
}

export function tick() {
  // плавный переход к новому состоянию
  if (!state.X || state.X.raf || !state.X.live) return;
  let last = 0;
  const step = now => {
    state.X.raf = 0;
    if (!state.X.live) return;
    const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016),
      k = calm.matches ? 1 : 1 - Math.exp(-dt * 8);
    last = now;
    let more = false;
    const go = (o, f, t, e) => {
      if (Math.abs(o[f] - t) < e) {
        o[f] = t;
        return;
      }
      o[f] += (t - o[f]) * k;
      more = true;
    };
    state.X.items.forEach(m => go(m.userData, 'on', m.userData.to, 0.004));
    const w = state.X.want,
      mv = new Set(state.X.items.map(m => m.userData.q.move && m.userData.q.move.id).filter(Boolean));
    mv.forEach(id => {
      state.X.cur[id] = state.X.cur[id] || 0;
      go(state.X.cur, id, w.open ? 1 : 0, 0.004);
    });
    go(state.X, 'clip', w.clip || 3200, 2);
    if (state.X.rotTo !== null) {
      go(state.X, 'rot', state.X.rotTo, 0.002);
      if (state.X.rot === state.X.rotTo) state.X.rotTo = null;
    }
    draw();
    if (more) state.X.raf = requestAnimationFrame(step);
  };
  state.X.raf = requestAnimationFrame(step);
}
