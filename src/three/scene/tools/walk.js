/* Прогулка по комнате */
import { $, calm } from '../../../base/lib/dom.js';
import { boomTo } from '../parts/boom.js';
import { to } from '../input/camera.js';
import { mark, apply } from '../input/select.js';
import { O, st, C } from '../render/stage.js';
import { state } from '../state.js';
import { tool } from './tools.js';

/* прогулка: взгляд на высоте глаз, шаги с проверкой стен и мебели */
export const keys = {};

export const WK = {
  KeyW: 'f',
  ArrowUp: 'f',
  KeyS: 'b',
  ArrowDown: 'b',
  KeyA: 'l',
  ArrowLeft: 'l',
  KeyD: 'r',
  ArrowRight: 'r',
};

const free1 = (x, z) => {
  const r = 165,
    W = state.b.W,
    hit = (x0, x1, z0, z1) => x > x0 - r && x < x1 + r && z > z0 - r && z < z1 + r;
  if (x < r || x > W + 1250 - r || z > state.b.LP - r) return false;
  if (z < r)
    return (
      (!state.b.p.doors || ((state.cur.dl || 0) > 0.8 && (state.cur.dr || 0) > 0.8)) &&
      x > 410 + r &&
      x < W - 410 - r &&
      z > -520
    );
  return !hit(0, 340, 0, 727) && !(state.showFurn && hit(0, 2160, 787, 2387));
};

export function walkOn() {
  if (state.cut) tool('cut', false);
  if (state.tape) tool('tape', false);
  if (state.xray) tool('xray', false);
  state.anim = null;
  state.spin = 0;
  if (state.boom) {
    boomTo(0);
    state.bs = 0;
  }
  state.from = null;
  mark(null);
  state.onPick(null);
  state.showFurn = true;
  $('bFurn').setAttribute('aria-pressed', true);
  apply();
  state.walk = {
    x: 2520,
    z: 1650,
    vx: 0,
    vz: 0,
    yaw: 0,
    pit: 0,
    eye: state.walk ? state.walk.eye : 1600,
    jx: 0,
    jy: 0,
    way: 0,
  };
  O.enabled = false;
  state.fov = 62;
  const p = new THREE.Vector3(state.walk.x, state.walk.eye, state.walk.z),
    t = new THREE.Vector3(900, 1330, 0),
    d = t.clone().sub(p);
  state.walk.yaw = Math.atan2(-d.x, -d.z);
  state.walk.pit = Math.atan2(d.y, Math.hypot(d.x, d.z));
  to(p, t, false, 1500);
  $('walkbar').hidden = false;
  st.classList.add('walk');
  document.querySelectorAll('#views button').forEach(q => q.setAttribute('aria-pressed', false));
  eyes();
}

export function walkOff() {
  if (!state.walk) return;
  state.walk = null;
  for (const k in keys) keys[k] = 0;
  state.fov = 38;
  O.enabled = true;
  $('walkbar').hidden = true;
  st.classList.remove('walk');
  state.onTool('walk');
}

export const eyes = () =>
  document
    .querySelectorAll('#walkbar [data-eye]')
    .forEach(x => x.setAttribute('aria-pressed', +x.dataset.eye === state.walk.eye));

export function stride(dt) {
  const w = state.walk,
    k = keys.shift ? 2600 : 1500,
    a = (keys.r ? 1 : 0) - (keys.l ? 1 : 0) + w.jx,
    f = (keys.f ? 1 : 0) - (keys.b ? 1 : 0) - w.jy,
    n = Math.max(1, Math.hypot(a, f)),
    s = Math.sin(w.yaw),
    c = Math.cos(w.yaw),
    tx = ((a * c - f * s) / n) * k,
    tz = ((-a * s - f * c) / n) * k,
    e = Math.min(1, dt * 9);
  w.vx += (tx - w.vx) * e;
  w.vz += (tz - w.vz) * e;
  const mv = Math.hypot(w.vx, w.vz) > 6;
  if (mv) {
    const x = w.x + w.vx * dt,
      z = w.z + w.vz * dt;
    if (free1(x, w.z)) w.x = x;
    else w.vx = 0;
    if (free1(w.x, z)) w.z = z;
    else w.vz = 0;
    w.way += Math.hypot(w.vx, w.vz) * dt;
  } else w.vx = w.vz = 0;
  const y = w.eye + (calm.matches ? 0 : Math.sin(w.way / 115) * 9 * Math.min(1, Math.hypot(w.vx, w.vz) / 1500));
  C.position.set(w.x, y, w.z);
  C.rotation.set(w.pit, w.yaw, 0, 'YXZ');
  O.target.set(w.x - s * Math.cos(w.pit) * 1200, y + Math.sin(w.pit) * 1200, w.z - c * Math.cos(w.pit) * 1200);
  return mv || a || f;
}
