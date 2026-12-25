/* Подробное сверление одной детали */
import { ez, cl } from '../../../base/fx/math.js';
import { buildDrillPart } from './drill-build.js';
import { moveDrill, followDrill } from './drill-tool.js';
import { ZERO, m4, v1, v2, fin } from '../scene.js';
import { only } from './single.js';
import { state } from '../state.js';
import { PI } from '../timeline.js';

/* ---------- подробное сверление одной детали ---------- */
export function drillFrame(g, u, t) {
  const v = g.v,
    id = 'd' + v.key + v.L;
  only();
  buildDrillPart(g, v, id);
  const N = g.ord.length,
    j = Math.max(0, Math.min(N, g.c)),
    h = state.O.hs[g.c],
    f2 = state.O.hs.findIndex(x => x.h.f === 2),
    fl = f2 < 0 ? 0 : g.flip ? ez(u) : g.c >= f2 ? 1 : 0,
    Y = 620;
  state.O.pg.position.set(825, Y + Math.sin(PI * fl) * (v.W * 0.5 + 60), 200);
  state.O.pg.rotation.x = PI * fl;
  state.O.pg.updateMatrix();
  const du = g.flip ? 0 : u,
    r0 = Math.max(1.1, (4.4 * state.O.z) / 1500);
  state.O.hs.forEach((x, i) => {
    const on = i < j || (i === g.c && du > 0.62);
    if (!on) {
      state.O.rg.setMatrixAt(i, ZERO);
      state.O.dk.setMatrixAt(i, ZERO);
      return;
    }
    const a = i === g.c ? cl((du - 0.62) / 0.38) : 1,
      r = Math.max(x.h.d / 2, r0 * 0.7),
      pop = 1 + 1.6 * (1 - a);
    state.O.rg.setMatrixAt(i, m4.compose(x.p, x.q, v1.set((r + r0) * pop, 0.8, (r + r0) * pop)));
    state.O.dk.setMatrixAt(i, m4.compose(v2.copy(x.p).addScaledVector(x.out, 0.4), x.q, v1.set(r, 0.8, r)));
  });
  fin(state.O.rg);
  fin(state.O.dk);
  state.O.tool.visible = !!h && !g.flip;
  moveDrill({ g, t, h, du, r0 });
  followDrill({ g, v, id, Y, du });
}
