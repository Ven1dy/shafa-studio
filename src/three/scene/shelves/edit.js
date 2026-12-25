/* Правка полок: перемещение и сохранение */
import { WC } from '../../../core/calc/index.js';
import { draw } from '../render/loop.js';
import { apply } from '../input/select.js';
import { kSave } from './keys.js';
import { gapsOf, SF, shM, edBar, SV, yAt } from './view.js';
import { O } from '../render/stage.js';
import { state } from '../state.js';

export const copyS = () => state.edit.S.map(l => l.slice());

export const mirror = s => {
  if (state.edit.both) state.edit.S[1 - s] = state.edit.S[s].slice();
};

// прилипание: равные проемы и полка напротив
export function edMove(s, i, y, key) {
  const l = state.edit.S[s],
    G = gapsOf(l),
    M1 = [];
  if (!key) {
    M1.push(Math.round((G[i][0] + G[i + 1][1] - 18) / 2));
    if (!state.edit.both) M1.push(...state.edit.S[1 - s]);
    M1.push(WC.SH0[i]);
    for (const v of M1)
      if (Math.abs(v - y) < 7 && SF.fit(l, i, v) === v) {
        y = v;
        break;
      }
  }
  const v = SF.fit(l, i, y);
  if (v === null || v === l[i]) return false;
  l[i] = v;
  mirror(s);
  [0, 1].forEach(k =>
    shM(k)
      .slice(1)
      .forEach((m, n) => {
        if (state.edit.S[k][n] !== undefined) {
          m.userData.c[1] = state.edit.S[k][n] + 9;
          m.userData.dy = 0;
        }
      }),
  );
  edBar();
  draw();
  return true;
}

export function edSave(was) {
  if (JSON.stringify(was) === JSON.stringify(state.edit.S)) return;
  state.edit.hist.push(was);
  state.onShelf(copyS());
}

export function grab(s, i, e, el) {
  if (state.edit.drag) return;
  kSave();
  if (!el.isConnected) el = SV.querySelector(`.grip[data-s="${s}"][data-i="${i}"]`);
  const y = yAt(e);
  if (y === null) return;
  state.edit.sel = [s, i];
  state.edit.drag = { s, i, d: state.edit.S[s][i] - y, was: copyS(), el, id: e.pointerId };
  el.setPointerCapture(e.pointerId);
  O.enabled = false;
  state.fly = null;
  apply();
  edBar();
  draw();
}

export function drop() {
  const d = state.edit && state.edit.drag;
  O.enabled = !state.walk;
  if (!d) return;
  state.edit.drag = null;
  apply();
  draw();
  edSave(d.was);
}
