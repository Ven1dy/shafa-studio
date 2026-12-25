/* Камера повторяет CSS-перспективу книги */
import { ez, PER } from './build.js';
import { state } from './state.js';

export function draw() {
  if (!state.X || !state.X.live || !state.X.pose) return;
  const p = state.X.pose,
    H = state.X.b.p.H,
    r = p.rise;
  for (const m of state.X.items) {
    const u = m.userData,
      c = u.c,
      mv = u.q.move,
      k = mv ? state.X.cur[mv.id] || 0 : 0,
      e = r >= 1 ? 1 : ez(r * 1.7 - (c[1] / H) * 0.7);
    let x = c[0],
      z = c[2],
      a = 0;
    if (mv && mv.t === 'door') {
      a = -mv.dir * k * 1.6;
      const dx = x - mv.px,
        z0 = z;
      x = mv.px + dx * Math.cos(a) + z0 * Math.sin(a);
      z = -dx * Math.sin(a) + z0 * Math.cos(a);
    }
    if (mv && mv.t === 'drawer') x += mv.dir * mv.dist * k;
    m.visible = u.on > 0.03 && e > 0.002;
    m.position.set(x, c[1] * e + (1 - u.on) * 1100, z);
    m.rotation.y = a;
    m.scale.set(1, Math.max(e, 0.002), 1);
  }
  state.X.hub.rotation.y = state.X.rot;
  state.X.cut.constant = state.X.clip > 3100 ? 1e5 : state.X.clip;
  const { C } = state.X,
    d = PER / p.s,
    th = p.th;
  C.position.set(0, d * Math.cos(th), d * Math.sin(th));
  C.up.set(0, Math.sin(th), -Math.cos(th));
  C.lookAt(0, 0, 0);
  C.fov = (2 * Math.atan(p.h / 2 / PER) * 180) / Math.PI;
  C.aspect = p.w / p.h;
  C.setViewOffset(p.w, p.h, p.w / 2 - p.cx, p.h / 2 - p.cy, p.w, p.h);
  state.X.floor.scale.set(p.fw / p.s, p.fh / p.s, 1);
  state.X.floor.position.x = p.fx / p.s;
  state.X.R.domElement.style.opacity = p.fade;
  state.X.R.render(state.X.S, C);
}
