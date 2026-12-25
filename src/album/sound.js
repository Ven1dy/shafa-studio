/* Звук страниц */
import { state } from './state.js';

let nz = null;

export function rustle(k) {
  if (!state.snd) return;
  try {
    state.ac = state.ac || new (window.AudioContext || webkitAudioContext)();
    if (state.ac.state === 'suspended') state.ac.resume();
    if (!nz) {
      nz = state.ac.createBuffer(1, state.ac.sampleRate, state.ac.sampleRate);
      const d = nz.getChannelData(0);
      for (let i = 0; i < d.length; i++)
        d[i] = (Math.random() * 2 - 1) * (0.6 + 0.4 * Math.sin(i * 0.013) * Math.random());
    }
    for (let j = 0; j < k; j++) {
      const t = state.ac.currentTime + 0.05 + j * 0.105,
        b = state.ac.createBufferSource(),
        f = state.ac.createBiquadFilter(),
        g = state.ac.createGain();
      b.buffer = nz;
      f.type = 'bandpass';
      f.Q.value = 0.8;
      f.frequency.setValueAtTime(1400, t);
      f.frequency.linearRampToValueAtTime(4200, t + 0.28);
      f.frequency.linearRampToValueAtTime(1100, t + 0.62);
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(0.11, t + 0.16);
      g.gain.linearRampToValueAtTime(0.05, t + 0.4);
      g.gain.linearRampToValueAtTime(0.13, t + 0.56);
      g.gain.linearRampToValueAtTime(0, t + 0.7);
      b.connect(f).connect(g).connect(state.ac.destination);
      b.start(t, Math.random() * 0.2, 0.75);
    }
  } catch (e) {}
}
