/* Состояние сцены до снимка и его возврат */
import { VIEWS } from '../config.js';
import { setCut, setPlane } from '../tools/cut.js';
import { setEve } from './light.js';
import { draw } from './loop.js';
import { paint } from '../tools/paint.js';
import { fill } from '../parts/rebuild.js';
import { tone } from './render.js';
import { size } from './resize.js';
import { hl, apply } from '../input/select.js';
import { C, O, tint, hidden, vis, R, S } from './stage.js';
import { state } from '../state.js';

/* Запоминает состояние сцены перед снимком для альбома */
export function rememberStage(name) {
  const keep = {
      cur: Object.assign({}, state.cur),
      boom: state.boom,
      bs: state.bs,
      dis: state.dis,
      dayBg: state.dayBg,
      pos: C.position.clone(),
      tg: O.target.clone(),
      fly: state.fly, // poseStage прерывает перелет камеры, после снимка он продолжается
      asp: C.aspect,
      sel: state.sel,
      ghost: state.ghost,
      showDim: state.showDim,
      showFurn: state.showFurn,
      view: state.view,
      xray: state.xray,
      cut: state.cut,
      eve: state.eve,
      things: !!(state.stuff && state.stuff.on),
      tint: Object.assign({}, tint),
      tape: state.tape,
      load: state.load,
      where: state.where,
      ev: state.ev,
      sky: state.sky,
      split: state.split,
      fov: C.fov,
      hidden: [...hidden],
      vis: Object.assign({}, vis),
      pr: R.getPixelRatio(),
      bg: S.background,
    },
    v = VIEWS.find(v => v[0] === name);
  return { keep, v };
}

/* Возвращает сцену в прежнее состояние */
export function restoreStage(keep, led0, ed0, pk) {
  if (pk) {
    pk.forEach(m => [].concat(m.userData.hl).forEach(x => x.dispose()));
    if (keep.sel) keep.sel.forEach(hl);
  }
  state.edit = ed0;
  state.load = keep.load;
  state.where = keep.where;
  state.cur = keep.cur;
  state.boom = keep.boom;
  state.bs = keep.bs;
  state.dis = keep.dis;
  state.lin = false;
  state.sel = keep.sel;
  state.ghost = keep.ghost;
  state.showDim = keep.showDim;
  state.showFurn = keep.showFurn;
  state.view = keep.view;
  Object.assign(vis, keep.vis);
  state.xray = keep.xray;
  state.tape = keep.tape;
  if (keep.things) fill(true);
  keep.hidden.forEach(m => hidden.add(m));
  if (keep.ev || keep.sky) {
    state.sky = keep.sky;
    setEve(keep.ev);
  }
  state.led = led0;
  state.split = keep.split;
  C.fov = keep.fov;
  for (const k in keep.tint) paint(k, keep.tint[k]);
  if (keep.cut) {
    setCut(keep.cut.a);
    state.cut.k = keep.cut.k;
    setPlane();
  }
  state.dayBg = keep.dayBg;
  tone();
  R.setPixelRatio(keep.pr);
  C.aspect = keep.asp;
  C.updateProjectionMatrix();
  C.position.copy(keep.pos);
  O.target.copy(keep.tg);
  O.update();
  state.fly = keep.fly;
  apply();
  size();
  draw();
}
