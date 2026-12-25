/* Звук фильма */
import { state } from './state.js';
import { inMv } from './timeline.js';
import { Movie } from '../movie/index.js';

/* звук фильма: включается кнопкой, идет только на обычной скорости */
export const snd = { on: false, ctx: null, buf: null, src: null, t0: 0, b0: 0 };

export function mute() {
  if (snd.src) {
    try {
      snd.src.stop();
    } catch (e) {}
    snd.src = null;
  }
}

export function tune() {
  mute();
  if (!snd.on || !snd.buf || !state.playing || !inMv() || state.mspeed !== 1) return;
  const s = snd.ctx.createBufferSource();
  s.buffer = snd.buf;
  s.connect(snd.ctx.destination);
  snd.t0 = snd.ctx.currentTime + 0.03;
  snd.b0 = state.time - state.det;
  s.start(snd.t0, snd.b0);
  snd.src = s;
}

export async function sound(on) {
  snd.on = on;
  if (!on) {
    tune();
    return;
  }
  snd.ctx = snd.ctx || new (window.AudioContext || window.webkitAudioContext)();
  snd.ctx.resume();
  if (!snd.buf && state.A) snd.buf = await Movie.sound(state.A.marks);
  tune();
}
