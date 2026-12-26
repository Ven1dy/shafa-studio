/* Режим цеха: переход по резам */
import { $ } from '../../base/lib/dom.js';
import { key, draw, D, tell, save } from './mode.js';
import { plan } from './plan.js';
import { awake, canSpeak, hush, stopRepeat } from './session.js';
import { state } from './state.js';
import { Store } from '../../base/store/index.js';

function load(i) {
  state.cur = i;
  state.P = plan(state.L[i].s, state.L[i].k);
  state.n = Math.max(
    0,
    Math.min(state.L[i].s.cuts.length, Store.has(state.H.key(state.L[i])) ? 1e9 : Store.num(key(), 0)),
  );
  draw();
}

export function open(i) {
  state.L = state.H.list();
  load(i);
  if (!D().open) D().showModal();
  awake(true);
  tell();
  $('shGo').focus();
}

function step(d) {
  const all = state.L[state.cur].s.cuts.length;
  if (d > 0 && state.n >= all) {
    if (!all) save(); // деталь размером с обрезок: резов нет
    if (state.cur < state.L.length - 1) {
      load(state.cur + 1);
      tell();
    } else D().close();
    return;
  }
  state.n = Math.max(0, Math.min(all, state.n + d));
  save();
  draw();
  tell();
}

export function initSteps() {
  $('shGo').onclick = () => step(1);
  $('shBack').onclick = () => step(-1);
  $('shX').onclick = () => D().close();
  D().addEventListener('close', () => {
    awake(false);
    hush();
    if (state.L.length) state.H.done(state.cur); // пусто после смены проекта
  });
  $('shV').hidden = !canSpeak();
  $('shV').onclick = e => {
    state.voice = !state.voice;
    e.currentTarget.setAttribute('aria-pressed', state.voice);
    if (state.voice) tell();
    else hush();
  };
  D().addEventListener('keydown', e => {
    stopRepeat(e);
    if (e.code === 'ArrowRight') step(1);
    else if (e.code === 'ArrowLeft') step(-1);
    else return;
    e.preventDefault();
  });
  // событие close приходит после расчета нового проекта, номер листа к нему не относится
  Store.on(why => {
    if (why !== 'open') return;
    if (D().open) D().close();
    Object.assign(state, { L: [], P: [], cur: 0, n: 0 });
  });
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && D().open) awake(true);
  });
}
