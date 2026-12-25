/* Вывод кадра и сравнение декоров */
import { FX } from '../../../base/fx/index.js';
import { DS, SD, root, M } from './materials.js';
import { look } from '../tools/paint.js';
import { edPos } from '../shelves/view.js';
import { S, R, C, st } from './stage.js';
import { state } from '../state.js';
import { tags } from '../tools/tags.js';
import { TG, tapeUI } from '../tools/tape.js';

let night;

export const tone = () => {
  DS.set(state.rm, state.dis);
  SD.light(FX.ez(state.dis));
  S.background = state.dayBg.clone().lerp(night, FX.ez(state.dis));
};

const one = () =>
  FX.render(R, S, C, {
    st: SD,
    k: state.dis,
    g: [root],
    hide: [state.rm.all, TG, state.dims],
    mirror: st.clientWidth > 620 && !(state.cut && state.cut.a === 'y'),
  });

// кадр на экран или в буфер; при сравнении слева рисуются прежние декоры, справа новые
export function shoot(rt) {
  rt = rt || null;
  const v = R.getDrawingBufferSize(new THREE.Vector2()),
    w = rt ? rt.width : v.x,
    h = rt ? rt.height : v.y,
    pr = rt ? 1 : R.getPixelRatio();
  if (!state.split) {
    if (rt) rt.scissorTest = false;
    R.setRenderTarget(rt);
    one();
    R.setRenderTarget(null);
    return;
  }
  const x = Math.round(w * Math.max(0, Math.min(1, state.split.x))),
    half = (a, b) => {
      if (b <= a) return;
      if (rt) {
        rt.scissor.set(a, 0, b - a, h);
        rt.scissorTest = true;
      } else {
        R.setScissor(a / pr, 0, (b - a) / pr, h / pr);
        R.setScissorTest(true);
      }
      R.setRenderTarget(rt);
      one();
    },
    now = {};
  half(x, w);
  for (const k in state.split.old) {
    now[k] = look(k);
    Object.assign(M[k], state.split.old[k]);
  }
  half(0, x);
  for (const k in now) Object.assign(M[k], now[k]);
  R.setRenderTarget(null);
  if (rt) rt.scissorTest = false;
  else R.setScissorTest(false);
}

export function render1() {
  C.updateMatrixWorld();
  tapeUI();
  tags();
  if (state.edit) edPos();
  shoot();
}

export function initRender() {
  night = new THREE.Color(FX.BG);
  state.dayBg = new THREE.Color(0xffffff);
}
