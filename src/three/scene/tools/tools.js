/* Переключение инструментов 3D */
import { boomTo } from '../parts/boom.js';
import { cmpUI } from './compare.js';
import { VIEWS } from '../config.js';
import { setCut, lookCut } from './cut.js';
import { doorsOpen, sync } from '../parts/doors.js';
import { tip } from '../input/hover.js';
import { loadOn } from '../load/mode.js';
import { draw } from '../render/loop.js';
import { size } from '../render/resize.js';
import { base } from './paint.js';
import { fill } from '../parts/rebuild.js';
import { apply } from '../input/select.js';
import { shelfOn } from '../shelves/mode.js';
import { st, open } from '../render/stage.js';
import { state } from '../state.js';
import { sunOn } from '../sun/mode.js';
import { go } from '../input/views.js';
import { walkOff, walkOn } from './walk.js';
import { whereOn } from '../where/mode.js';

let TOOL;

export const IS = {
  shelf: () => !!state.edit,
  load: () => !!state.load,
  where: () => !!state.where,
  tape: () => !!state.tape,
  cut: () => !!state.cut,
  xray: () => state.xray,
  things: () => !!(state.stuff && state.stuff.on),
  eve: () => state.eve,
  sun: () => !!state.sun,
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
  if (state.where && on && !['where', 'things', 'eve', 'led'].includes(k)) {
    whereOn(false);
    state.onTool('where');
  }
  if (on !== IS[k]()) TOOL[k](on);
  state.onTool(k);
  return on;
};

function switchTape(on) {
  if (on) walkOff();
  state.tape = on ? { p: [], h: null } : null;
  st.classList.toggle('tape', on);
  tip(null);
  draw();
}

function switchCut(on) {
  walkOff();
  if (on && state.boom) {
    state.anim = null;
    state.from = null;
    boomTo(0);
    state.bs = 0;
  }
  setCut(on ? 'x' : null);
  if (on) {
    // первый расчет размера ставит общий ракурс, ракурс разреза должен идти после него.
    // Во время снимка размер холста увеличен, менять его нельзя
    if (!state.hold) size();
    lookCut();
  } else go(state.view);
}

function switchXray(on) {
  state.xray = on;
  apply();
  draw();
}

function switchThings(on) {
  fill(on);
  if (on && !doorsOpen()) {
    open.dl = open.dr = true;
    sync();
  }
  apply();
  draw();
}

function switchEvening(on) {
  state.eve = on;
  draw();
}

function switchLed(on) {
  state.led = on;
  if (on && !doorsOpen()) {
    open.dl = open.dr = true;
    sync();
  }
  apply();
  draw();
}

function switchWalk(on) {
  if (on) walkOn();
  else {
    walkOff();
    go(VIEWS[0]);
  }
}

function switchCompare(on) {
  state.split = on ? { x: 0.5, old: Object.assign({}, base) } : null;
  cmpUI();
  draw();
}

export function initTools() {
  TOOL = {
    shelf: shelfOn,
    load: loadOn,
    where: whereOn,
    sun: sunOn,
    tape: switchTape,
    cut: switchCut,
    xray: switchXray,
    things: switchThings,
    eve: switchEvening,
    led: switchLed,
    walk: switchWalk,
    cmp: switchCompare,
  };
}
