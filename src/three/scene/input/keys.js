/* Клавиши 3D: Esc закрывает инструмент или снимает выделение, цифры - ракурсы */
import { burst } from '../parts/boom.js';
import { VIEWS } from '../config.js';
import { draw } from '../render/loop.js';
import { mark } from './select.js';
import { state } from '../state.js';
import { tool } from '../tools/tools.js';
import { go } from './views.js';

function escape() {
  if (state.edit) tool('shelf', false);
  else if (state.load) tool('load', false);
  else if (state.where) tool('where', false);
  else if (state.tape && state.tape.p.length) {
    state.tape.p = [];
    state.tape.h = null;
    draw();
  } else if (state.tape) tool('tape', false);
  else if (state.boom && !state.sel) burst();
  else {
    mark(null);
    state.onPick(null);
  }
}

export function key(c) {
  if (c === 'Escape') escape();
  else if (!state.edit) {
    const v = VIEWS[+c - 1];
    if (v) go(v);
  }
}
