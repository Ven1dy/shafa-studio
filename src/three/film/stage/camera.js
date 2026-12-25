/* Вывод кадра и камера анимации */
import { K } from '../bridge.js';
import { R, S, C, SD, kd, P, O } from './stage.js';
import { state } from '../state.js';
import { FX } from '../../../base/fx/index.js';
import { $ } from '../../../base/lib/dom.js';

export function out() {
  FX.render(R, S, C, {
    st: SD,
    k: kd,
    g: K.gs,
    hide: [state.rm.all, P.m],
    mirror: $('fstage').clientWidth > 620 || K.hq,
  });
}

// камера: сама ведет кадр, пока ее не повернули рукой; на следующей сцене плавно возвращается
export function look(ps, tg, key) {
  if (state.stepWas !== key) {
    state.rel =
      state.user && state.stepWas !== -1 ? { p: C.position.clone(), t: O.target.clone(), s: performance.now() } : null;
    state.user = false;
    state.stepWas = key;
  }
  if (state.user) return;
  const k = C.aspect < 1.2 ? Math.min(1.9, 1.3 / C.aspect) : 1;
  ps.sub(tg).multiplyScalar(k).add(tg);
  if (state.rel) {
    const e = 1 - FX.ez((performance.now() - state.rel.s) / 900);
    if (e > 0) {
      ps.lerp(state.rel.p, e);
      tg.lerp(state.rel.t, e);
    } else state.rel = null;
  }
  C.position.copy(ps);
  O.target.copy(tg);
  O.update();
}
