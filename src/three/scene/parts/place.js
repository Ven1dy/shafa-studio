/* Положение деталей: двери, ящики, разборка */
import { FX } from '../../../base/fx/index.js';
import { M, DS } from '../render/materials.js';
import { state } from '../state.js';
import { showPlace } from '../where/view.js';

export function place() {
  for (const m of state.stuff && state.stuff.on ? state.items.concat(state.stuff) : state.items) {
    const u = m.userData,
      mv = u.q.move,
      c = u.c;
    let x = c[0],
      y = c[1] + (u.dy || 0),
      z = c[2],
      a = 0;
    const k = mv ? state.cur[mv.id] || 0 : 0;
    if (mv && mv.t === 'door') {
      a = -mv.dir * k * 1.6;
      const dx = x - mv.px,
        z0 = z;
      x = mv.px + dx * Math.cos(a) + z0 * Math.sin(a);
      z = -dx * Math.sin(a) + z0 * Math.cos(a);
    }
    if (mv && mv.t === 'drawer') x += mv.dir * mv.dist * k;
    let w = 0;
    if (state.bs) {
      const k = state.lin ? state.bs : FX.part(state.bs, u.lag);
      w = state.lin ? 0 : Math.sin(Math.PI * k) * u.tw;
      x += u.pull[0] * k;
      y += u.pull[1] * k + Math.abs(w) * 260;
      z += u.pull[2] * k;
      if (state.kOn)
        for (let i = 1; i < m.children.length; i++) {
          const c = m.children[i],
            f = c.userData;
          c.position.set(f.p[0] + f.f[0] * k, f.p[1] + f.f[1] * k, f.p[2] + f.f[2] * k);
        }
    }
    m.position.set(x, y, z);
    m.rotation.set(w * 0.5, a, w);
  }
  showPlace();
}

export const mats = q => {
  if (q.mat !== 'D') return M[q.mat];
  const t = ['x', 'y', 'd'].findIndex(a => !q.ax.includes(a));
  return [0, 0, 1, 1, 2, 2].map(i => (i === t || q.layer !== 'panel' ? M.D : M.black));
};

// видеопамять старых сеток освобождается явно, общие материалы остаются
export const wipe = (o, mt) =>
  o.traverse(m => {
    if (m.geometry && !m.isSprite) m.geometry.dispose();
    const t = mt && m.material;
    if (t && !Object.values(M).includes(t) && !Object.values(DS.M).includes(t)) {
      if (t.map) t.map.dispose();
      t.dispose();
    }
  });
