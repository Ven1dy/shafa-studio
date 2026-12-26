/* Анимация: раскрой, сверление, сборка, фильм */
import { make3d } from './stage/make3d.js';
import { play, seek } from './play.js';
import { render } from './player.js';
import { snd, mute, sound, tune } from './sound.js';
import { state } from './state.js';
import { STEPS, setSteps } from './steps.js';
import { inMv, build, rng, can, segAt } from './timeline.js';

export const Film = {
  STEPS,
  shot(i, w, h, mark) {
    if (state.A === null) state.A = make3d() || false;
    return state.A ? state.A.shot(i, w, h, mark) : '';
  },
  /* Перед расчетом другого проекта: следующий set() ставит первый кадр фильма, как при запуске страницы */
  reset() {
    play(false);
    state.b = undefined;
    state.user = false;
    state.rel = null;
  },
  /* m - расчет, s - листы раскроя, name() - название проекта */
  set(m, s, name) {
    const f = !state.b,
      mv = f || inMv(),
      k = f ? 0 : state.time - (mv ? state.det : 0);
    state.b = m;
    state.sheets = s;
    state.name = name;
    setSteps(m);
    build();
    state.key = '';
    state.chWas = -1;
    state.time = Math.min(state.total - 0.001, (mv && state.total > state.det ? state.det : 0) + k);
    snd.buf = null;
    mute();
    if (state.A) state.A.load();
    render();
  },
  show(v) {
    state.visible = v;
    if (!v) {
      if (state.playing) play(false);
    } else if (state.playing) play(true);
    else render();
  },
  play,
  seek,
  get playing() {
    return state.playing;
  },
  get time() {
    return state.time;
  },
  get total() {
    return state.total;
  },
  get range() {
    return rng();
  },
  // камеру повернул пользователь
  get turned() {
    return state.user;
  },
  set turned(v) {
    state.user = v;
  },
  get movie() {
    return inMv();
  },
  get rate() {
    return inMv() ? state.mspeed : state.speed;
  },
  sound,
  get ready() {
    return can();
  },
  flat(v) {
    state.flat = v;
    state.key = '';
    render();
  },
  grab(t, w, h) {
    if (state.A === null) state.A = make3d() || false;
    return state.A.grab(t, w, h);
  },
  marks: () => state.A && state.A.marks,
  get chaps() {
    return state.chaps;
  },
  get cur() {
    return state.chWas;
  },
  chap(i) {
    if (state.chaps[i]) seek(state.chaps[i].t0 + 0.001);
  },
  step(d) {
    const g = segAt(state.time);
    const n = g.ch + d;
    this.chap(
      (d < 0 && state.time - state.chaps[g.ch].t0 > 1.2) ||
        !state.chaps[n] ||
        (state.chaps[n].ph === 3) !== (g.ph === 3)
        ? g.ch
        : n,
    );
  },
  speed(v) {
    if (inMv()) state.mspeed = v;
    else state.speed = v;
    tune();
  },
  on(f) {
    state.onCh = f;
  },
};
