/* Цикл кадров: какие плавные переходы идут и нужен ли следующий кадр */
import { calm } from '../../../base/lib/dom.js';
import { boomTo } from '../parts/boom.js';
import { cmpUI } from '../tools/compare.js';
import { setEve, glow } from './light.js';
import { SD } from './materials.js';
import { place } from '../parts/place.js';
import { stopAcc, startAcc } from './quality.js';
import { tone, render1 } from './render.js';
import { apply } from '../input/select.js';
import { C, O, st, open } from './stage.js';
import { eveTo, stepSun } from '../sun/mode.js';
import { state } from '../state.js';
import { stride } from '../tools/walk.js';

const stu = () => (state.boom || state.cut || state.xray ? 1 : 0);

/* Переходы разборки, комнаты, полок, света и шторки. Возвращает true, если нужен следующий кадр */
function stepEffects(now, more, dt, dw) {
  if (state.anim) {
    if (!state.anim.s) state.anim.s = now;
    const k = Math.min(1, (now - state.anim.s) / state.anim.d);
    boomTo(state.anim.a + (state.anim.b - state.anim.a) * k);
    if (k === 1) {
      state.spin = state.anim.b ? 1 : 0;
      state.anim = null;
    }
    more = true;
  }
  if (state.bs !== state.boom) {
    state.bs =
      state.anim || calm.matches || Math.abs(state.boom - state.bs) < 0.002
        ? state.boom
        : state.bs + (state.boom - state.bs) * Math.min(1, dt * 10);
    more = true;
  }
  if (state.kOn !== state.bs > 0.02) apply();
  if (state.dis !== stu()) {
    const t = stu();
    state.dis = calm.matches ? t : t ? Math.min(1, state.dis + dw / 0.95) : Math.max(0, state.dis - dw / 1.5);
    more = true;
    tone();
  }
  if (state.edit)
    for (const m of state.items) {
      const u = m.userData;
      if (u.dy) {
        u.dy = calm.matches || Math.abs(u.dy) < 0.6 ? 0 : u.dy * Math.exp(-dt * 11);
        more = true;
      }
    }
  if (state.ringT) {
    state.ringT = Math.min(1, state.ringT + dw / 1.5);
    SD.ring(state.ringT);
    if (state.ringT === 1) state.ringT = 0;
    more = true;
  }
  const night = eveTo();
  if (state.ev !== night) {
    state.ev = calm.matches
      ? night
      : state.ev < night
        ? Math.min(night, state.ev + dw / 0.9)
        : Math.max(night, state.ev - dw / 0.9);
    setEve(state.ev);
    more = true;
  }
  if (state.split && state.split.auto) {
    state.split.x -= dw / 1.15;
    if (state.split.x <= 0) state.split = null;
    cmpUI();
    more = true;
  }
  return stepSun(dw) || more;
}

/* Угол обзора, перелет, прогулка, круг камеры */
function stepCamera(now, more, dt) {
  if (Math.abs(C.fov - state.fov) > 0.05) {
    C.fov = calm.matches ? state.fov : C.fov + (state.fov - C.fov) * Math.min(1, dt * 4.5);
    C.updateProjectionMatrix();
    more = true;
  } else if (C.fov !== state.fov) {
    C.fov = state.fov;
    C.updateProjectionMatrix();
  }
  if (state.fly) {
    if (!state.fly.s) state.fly.s = now;
    const k = Math.min(1, (now - state.fly.s) / state.fly.d),
      e = k * k * (3 - 2 * k);
    C.position.lerpVectors(state.fly.p0, state.fly.p1, e);
    O.target.lerpVectors(state.fly.t0, state.fly.t1, e);
    if (k === 1) state.fly = null;
    more = true;
  } else if (state.walk) {
    if (stride(dt)) more = true;
  } else if (state.spin && st.clientWidth && !document.hidden) {
    const a = dt * 0.16,
      x = C.position.x - O.target.x,
      z = C.position.z - O.target.z;
    C.position.x = O.target.x + x * Math.cos(a) + z * Math.sin(a);
    C.position.z = O.target.z - x * Math.sin(a) + z * Math.cos(a);
    state.spin += a;
    if (state.spin > 7.3) state.spin = 0;
    more = true;
  }
  return more;
}

/* Двери и ящики */
function stepDoors(more) {
  for (const k in open) {
    const t = open[k] ? 1 : 0,
      c = state.cur[k] || 0;
    if (Math.abs(t - c) > 0.004) {
      state.cur[k] = calm.matches ? t : c + (t - c) * 0.16;
      more = true;
    } else state.cur[k] = t;
  }
  return more;
}

export const draw = () => {
  stopAcc();
  if (!state.raf && !state.hold)
    state.raf = requestAnimationFrame(now => {
      state.raf = 0;
      let more = false;
      const dt = state.lt ? Math.min(0.05, (now - state.lt) / 1000) : 0.016,
        dw = state.lt ? Math.min(0.8, (now - state.lt) / 1000) : 0.016;
      state.lt = now;
      more = stepEffects(now, more, dt, dw);
      more = stepCamera(now, more, dt);
      if (!state.walk || state.fly) O.update();
      more = stepDoors(more);
      place();
      glow();
      render1();
      if (more) draw();
      else {
        state.lt = 0;
        startAcc();
      }
    });
};
