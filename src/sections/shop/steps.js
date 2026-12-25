/* Режим цеха: переход по резам */
import { $ } from '../../base/lib/dom.js';
import { key, draw, D, tell, save } from './mode.js';
import { plan } from './plan.js';
import { state } from './state.js';
import { Store } from '../../base/store/index.js';

async function awake(on) {
  try {
    if (on && navigator.wakeLock) state.lock = await navigator.wakeLock.request('screen');
    else if (state.lock) {
      await state.lock.release();
      state.lock = null;
    }
  } catch (e) {
    state.lock = null;
  }
}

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
    if (window.speechSynthesis) speechSynthesis.cancel();
    state.H.done(state.cur);
  });
  $('shV').hidden = !window.speechSynthesis;
  $('shV').onclick = e => {
    state.voice = !state.voice;
    e.currentTarget.setAttribute('aria-pressed', state.voice);
    if (state.voice) tell();
    else speechSynthesis.cancel();
  };
  D().addEventListener('keydown', e => {
    if (e.code === 'ArrowRight') step(1);
    else if (e.code === 'ArrowLeft') step(-1);
    else return;
    e.preventDefault();
  });
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && D().open) awake(true);
  });
}
