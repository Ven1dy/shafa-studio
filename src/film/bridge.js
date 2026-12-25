/* Что получает фильм от анимации */
import { look } from './camera.js';
import { M, S, C, R, SD, P, root, pins, mood, shadow } from './stage.js';
import { state } from './state.js';
import { STEPS } from './steps.js';

export let K;

export function initBridge() {
  K = {
    M,
    S,
    C,
    R,
    SD,
    P,
    root,
    pins,
    STEPS,
    mood,
    shadow,
    look,
    gs: [root, pins],
    get b() {
      return state.b;
    },
    get sheets() {
      return state.sheets;
    },
    get ms() {
      return state.ms;
    },
    get pm() {
      return state.pm;
    },
  };
}
