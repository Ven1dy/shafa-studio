/* Переключение инструментов 3D */
import { $ } from '../../../base/lib/dom.js';
import { boomTo } from '../parts/boom.js';
import { cmpUI } from './compare.js';
import { FAST, VIEWS } from '../config.js';
import { setCut, lookCut } from './cut.js';
import { sync } from '../parts/doors.js';
import { tip } from '../input/hover.js';
import { loadOn } from '../load/mode.js';
import { draw } from '../render/loop.js';
import { base } from './paint.js';
import { fill } from '../parts/rebuild.js';
import { apply } from '../input/select.js';
import { shelfOn } from '../shelves/mode.js';
import { st, open } from '../render/stage.js';
import { state } from '../state.js';
import { go } from '../input/views.js';
import { walkOff, walkOn } from './walk.js';

let TOOL;

export const IS = {
  shelf: () => !!state.edit,
  load: () => !!state.load,
  tape: () => !!state.tape,
  cut: () => !!state.cut,
  xray: () => state.xray,
  things: () => !!(state.stuff && state.stuff.on),
  eve: () => state.eve,
  led: () => state.led,
  walk: () => !!state.walk,
  cmp: () => !!state.split && !state.split.auto,
};

export const tool = (k, on) => {
  on = on === undefined ? !IS[k]() : on;
  if (state.edit && on && k !== 'shelf' && !['things', 'eve', 'led'].includes(k)) {
    shelfOn(false);
    state.onTool('shelf');
  }
  if (state.load && on && k !== 'load' && k !== 'eve') {
    loadOn(false);
    state.onTool('load');
  }
  if (on !== IS[k]()) TOOL[k](on);
  state.onTool(k);
  return on;
};

export function initTools() {
  $('legend').innerHTML = Object.values(FAST)
    .map(f => `<span><i class="dot" style="background:var(--k-${f[2]})"></i>${f[0]}</span>`)
    .join('');
  TOOL = {
    shelf: shelfOn,
    load: loadOn,
    tape: on => {
      if (on) walkOff();
      state.tape = on ? { p: [], h: null } : null;
      st.classList.toggle('tape', on);
      tip(null);
      draw();
    },
    cut: on => {
      walkOff();
      if (on && state.boom) {
        state.anim = null;
        state.from = null;
        boomTo(0);
        state.bs = 0;
      }
      setCut(on ? 'x' : null);
      if (on) lookCut();
      else go(state.view);
    },
    xray: on => {
      state.xray = on;
      apply();
      draw();
    },
    things: on => {
      fill(on);
      if (on && !(open.dl && open.dr)) {
        open.dl = open.dr = true;
        sync();
      }
      apply();
      draw();
    },
    eve: on => {
      state.eve = on;
      draw();
    },
    led: on => {
      state.led = on;
      if (on && !(open.dl && open.dr)) {
        open.dl = open.dr = true;
        sync();
      }
      apply();
      draw();
    },
    walk: on => {
      if (on) walkOn();
      else {
        walkOff();
        go(VIEWS[0]);
      }
    },
    cmp: on => {
      state.split = on ? { x: 0.5, old: Object.assign({}, base) } : null;
      cmpUI();
      draw();
    },
  };
}
