/* Пуск, пауза, перемотка */
import { render } from './player.js';
import { snd, tune } from './sound.js';
import { state } from './state.js';
import { rng, inMv } from './timeline.js';
import { $ } from '../../base/lib/dom.js';

let raf = 0;

function tick(now) {
  raf = 0;
  if (!state.playing || !state.visible) return;
  const [, r1] = rng(),
    mv = inMv();
  if (snd.src) state.time = Math.min(r1 - 0.001, state.det + snd.b0 + Math.max(0, snd.ctx.currentTime - snd.t0));
  else
    state.time = Math.min(
      r1 - 0.001,
      state.time + Math.max(0, Math.min(0.1, (now - state.last) / 1000)) * (mv ? state.mspeed : state.speed),
    );
  state.last = now;
  const end = state.time >= r1 - 0.01;
  if (end) play(false);
  render();
  if (!end && !raf) raf = requestAnimationFrame(tick);
}

export function play(on) {
  const [r0, r1] = rng();
  if (on && state.time >= r1 - 0.02) state.time = r0;
  state.playing = on;
  $('fPlay').textContent = on ? 'Пауза' : 'Пуск';
  tune();
  if (on) {
    state.last = performance.now();
    if (!raf) raf = requestAnimationFrame(tick);
  }
  render();
}

export const seek = t => {
  state.time = Math.max(0, Math.min(state.total - 0.001, t));
  render();
  tune();
};
