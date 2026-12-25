/* Объемная модель над раскрытым альбомом */
import { calm } from '../../base/lib/dom.js';
import { PER, build } from './build.js';
import { draw } from './draw.js';
import { set, ctx, tick, dress } from './model.js';
import { initPick, V, Q } from './pick.js';
import { state } from './state.js';

export const Popup = {
  PER,
  get live() {
    return !!(state.X && state.X.live);
  },
  get rot() {
    return state.X ? state.X.rot : 0;
  },
  open(host, b) {
    if (state.dead) return false;
    try {
      state.X = state.X || build();
    } catch (e) {
      state.dead = true;
      return false;
    }
    if (state.X.b !== b) set(b);
    state.X.live = true;
    state.X.mark = 0;
    state.X.rot = -1.5;
    state.X.rotTo = -0.42;
    if (calm.matches) state.X.rot = -0.42;
    host.append(state.X.R.domElement);
    return true;
  },
  close() {
    if (!state.X) return;
    state.X.live = false;
    cancelAnimationFrame(state.X.raf);
    state.X.raf = 0;
    state.X.R.domElement.remove();
    state.X.w = 0;
  },
  /* p: w, h размер полотна; cx, cy середина книги на нем; s пикселей в мм; th наклон, рад; rise 0..1; fw, fh, fx тень на странице */
  pose(p) {
    if (!state.X || !state.X.live) return;
    if (state.X.w !== p.w || state.X.h !== p.h) {
      state.X.w = p.w;
      state.X.h = p.h;
      state.X.R.setSize(p.w, p.h, false);
    }
    state.X.pose = p;
    if (!state.X.raf) draw();
  },
  attach(host) {
    if (state.X && state.X.live) host.append(state.X.R.domElement);
  },
  ctx,
  tick,
  mark(n) {
    if (!state.X || state.X.mark === n) return;
    state.X.mark = n;
    dress();
    tick();
  },
  turn(dx) {
    state.X.rotTo = null;
    state.X.rot += dx;
    tick();
  },
  hit(x, y) {
    if (!state.X || !state.X.live || !state.X.pose) return null;
    const p = state.X.pose;
    V.set((x / p.w) * 2 - 1, 1 - (y / p.h) * 2);
    state.X.C.updateMatrixWorld();
    Q.setFromCamera(V, state.X.C);
    const l = Q.intersectObjects(state.X.items.filter(m => m.visible)).filter(
      h => h.object.material !== state.X.ghost && h.point.y <= state.X.clip,
    );
    return l.length ? l[0].object.userData.q : null;
  },
  over(x, y) {
    if (!state.X || !state.X.live || !state.X.pose) return false;
    const p = state.X.pose;
    V.set((x / p.w) * 2 - 1, 1 - (y / p.h) * 2);
    state.X.C.updateMatrixWorld();
    Q.setFromCamera(V, state.X.C);
    return Q.intersectObjects(state.X.items.filter(m => m.visible)).length > 0;
  },
};

export function initPopup() {
  initPick();
}
