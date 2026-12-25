/* Подробный раскрой одного листа */
import { hash, cl } from '../../../base/fx/math.js';
import { Mats } from '../../../view/mats/index.js';
import { board } from './board.js';
import { one, K, M, line, P, V } from '../scene.js';
import { only, wipe, own, plate } from './single.js';
import { sparks } from '../frame/sparks.js';
import { state } from '../state.js';
import { PI, YB, back } from '../timeline.js';

/* Деталь на листе: плита с рисунком декора, контур и табличка с номером. p - место детали из s.put */
function sheetPart(g, bd, p) {
  const o = new THREE.Group(),
    ge = new THREE.BoxGeometry(p.w, bd.t, p.h),
    a = ge.attributes,
    r = Math.abs(p.w - K.b.rows[p.n - 1].cL) > 0.5;
  for (let i = 0; i < a.uv.count; i++) {
    const l = r ? a.position.getZ(i) : a.position.getX(i),
      w = r ? a.position.getX(i) : a.position.getZ(i);
    a.uv.setXY(i, w / Mats.TILE + p.n * 0.16, l / Mats.TILE + p.n * 0.16);
  }
  const m = own(new THREE.Mesh(ge, M[g.k]));
  m.castShadow = m.receiveShadow = true;
  const e = own(new THREE.LineSegments(new THREE.EdgesGeometry(ge), line)),
    s = Math.min(190, Math.min(p.w, p.h) * 1.7, Math.max(p.w, p.h) * 0.8),
    l = plate('№' + p.n, s, s * 0.375);
  l.position.y = bd.t / 2 + 1.5;
  if (p.h > p.w * 1.2) l.rotation.z = PI / 2;
  o.add(m, e, l);
  o.position.set(825 + p.x + p.w / 2 - bd.m.L / 2, 0, 200 + p.y + p.h / 2 - bd.m.W / 2);
  one.add(o);
  return { o, p, d: Math.hypot(p.x + p.w / 2 - bd.m.L / 2, p.y + p.h / 2 - bd.m.W / 2) };
}

/* Лист и его детали создаются один раз на лист */
function buildSheet(g, id) {
  if (one.userData.id !== id) {
    wipe();
    one.userData.id = id;
    const bd = board(g.k, g.s, one, 825, 200);
    state.O = { bd, ps: g.s.put.map(p => sheetPart(g, bd, p)) };
  }
}

/* Отделенная деталь приподнимается над листом, один рез после отделения над ней частицы. n - число резов с долей текущего */
function liftParts(bd, n) {
  for (const x of state.O.ps) {
    const a = n - x.p.done;
    x.o.visible = a >= 0;
    if (a >= 0) {
      x.o.position.y = YB + bd.t / 2 + 70 * back(a / 1.3);
      if (a < 1)
        for (let j = 0; j < 10; j++)
          P.add(
            x.o.position.x + (hash(j + x.d) - 0.5) * x.p.w,
            x.o.position.y + 16,
            x.o.position.z + (hash(j * 3 + x.d) - 0.5) * x.p.h,
            46,
            (1 - a) * 0.8,
            (1 - a) * 0.42,
            (1 - a) * 0.14,
          );
    }
  }
}

/* Кадр раскроя: g - сцена листа (k материал, i номер листа, s лист, c номер реза), u - доля реза, t - время */
export function cutFrame(g, u, t) {
  const id = 'c' + g.k + g.i;
  only();
  buildSheet(g, id);
  const bd = state.O.bd,
    n = g.c < 0 ? -1 : g.c >= g.s.cuts.length ? g.s.cuts.length + u : g.c + u;
  bd.set(n, 0, t);
  liftParts(bd, n);
  const c = g.s.cuts[g.c];
  if (c) sparks(a => bd.pos(g.c + u - a / g.dur > g.c ? g.c + u - a / g.dur : -1), t, 825, 200, 110, 190, 15);
  const s = bd.pos(cl(n, 0, g.s.cuts.length - 0.001)),
    k = s ? 0.1 : 0;
  K.look(
    V(825 + (s ? s.x * k : 0) + 500, 2950, 2500),
    V(825 + (s ? s.x * k : 0), 0, 260 + (s ? s.z * k : 0)),
    'cut' + id,
  );
}
