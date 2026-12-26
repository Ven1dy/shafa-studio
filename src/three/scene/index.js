/* 3D-модель: команды для остальных разделов портала */
import { $ } from '../../base/lib/dom.js';
import { LAY } from './config.js';
import { make } from './make.js';
import { state } from './state.js';

export const Scene = {
  LAY,
  init(m, f, g, t) {
    state.b = m;
    state.onPick = f;
    state.onLayer = g;
    state.onTool = t || state.onTool;
    if (window.THREE && THREE.OrbitControls) state.A = make();
    else $('wait').textContent = '3D-библиотека не загрузилась. Проверьте папку vendor рядом с index.html.';
  },
  set(m) {
    state.b = m;
    if (state.A) state.A.rebuild();
  },
  /* Перед расчетом другого проекта. Возвращает незаписанные высоты полок или null */
  reset: () => (state.A ? state.A.reset() : null),
  shelves(f) {
    state.onShelf = f;
  },
  onPlace(f) {
    state.onPlace = f;
  },
  // выбранное место хранения и подлет к месту
  get place() {
    return state.where && state.where.place ? state.where.place.id : null;
  },
  toPlace(id) {
    if (state.A) state.A.toPlace(id, true);
  },
  pick(n) {
    if (!state.A) return;
    if (state.where) state.A.tool('where', false);
    if (state.load) state.A.tool('load', false);
    const l = state.A.items.filter(m => m.userData.q.n === n);
    if (l.length && !state.A.vis[l[0].userData.q.layer]) {
      state.A.vis[l[0].userData.q.layer] = true;
      state.onLayer();
    }
    state.A.mark(l, true);
  },
  clear() {
    if (state.A) state.A.mark(null);
  },
  get on() {
    return !!state.A;
  },
  tool: (k, on) => state.A && state.A.tool(k, on),
  is: k => !!state.A && state.A.is(k),
  focus() {
    if (state.A) state.A.focus();
  },
  hide() {
    if (state.A) state.A.hide();
  },
  unhide() {
    if (state.A) state.A.unhide();
  },
  get hidden() {
    return state.A ? state.A.hidden : 0;
  },
  paint(k, v) {
    if (state.A) state.A.paint(k, v);
  },
  tint: k => state.A && state.A.tint(k),
  key(c) {
    if (state.A) state.A.key(c);
  },
  photo: () => (state.A ? state.A.photo() : null),
  wear(o, q) {
    if (state.A) state.A.wear(o, q);
  },
  get led() {
    return state.A ? state.A.led : 0;
  },
  get eye() {
    return state.A && state.A.eye;
  },
  get acc() {
    return state.A && state.A.acc;
  },
  burst() {
    if (state.A) state.A.burst();
  },
  vis: k => !state.A || state.A.vis[k],
  layer(k, on) {
    if (state.A) {
      state.A.vis[k] = on;
      state.A.apply();
      state.A.draw();
    }
  },
  shot: (...a) => (state.A ? state.A.shot(...a) : ''),
};
