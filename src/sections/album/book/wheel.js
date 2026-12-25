/* Перелистывание колесом */
import { st, small } from './base.js';
import { turn } from './fly.js';
import { stop } from '../tools/dock.js';
import { state } from '../state.js';

let wh = 0;
let wt = 0;

export function initBookWheel() {
  st.addEventListener(
    'wheel',
    e => {
      if (state.zoom || small() || e.ctrlKey || !state.G) return;
      e.preventDefault();
      if (e.timeStamp - wt > 250) wh = 0;
      wt = e.timeStamp;
      wh += e.deltaY || e.deltaX;
      if (Math.abs(wh) > 50 && (!state.fl || state.fl === state.peek)) {
        stop();
        turn(wh > 0 ? 1 : -1);
        wh = 0;
      }
    },
    { passive: false },
  );
}
