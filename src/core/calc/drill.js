/* Сверление: проверка точки и набор соединений (конфирмат, эксцентрик, шкант, саморез, анкер) */
import { T } from './constants.js';
import { KIND } from './kinds.js';
import { r1 } from '../../base/lib/format.js';

/* Номер оси в box детали */
const A = { x: 0, y: 1, d: 2 };

/* Точка pt, сдвинутая на v мм вдоль оси ax */
function mv(pt, ax, v) {
  const r = pt.slice();
  r[A[ax]] += v;
  return r;
}

/* Отверстие вида kind в детали q: точка pt на поверхности, сверло идет по оси ax в сторону dir. Ошибки - в errs */
function drillHole(errs, q, pt, ax, dir, kind) {
  const b = q.box,
    k = KIND[kind],
    tax = ['x', 'y', 'd'].find(a => !q.ax.includes(a)),
    th = b[A[tax] + 3],
    start = dir > 0 ? b[A[ax]] : b[A[ax]] + b[A[ax] + 3];
  if (Math.abs(pt[A[ax]] - start) > 0.05) errs.push(`${q.name}: ${kind} не на поверхности (${pt.map(r1)})`);
  for (const a of ['x', 'y', 'd'])
    if (a !== ax && (pt[A[a]] < b[A[a]] + k.d / 2 || pt[A[a]] > b[A[a]] + b[A[a] + 3] - k.d / 2))
      errs.push(`${q.name}: ${kind} за краем по ${a} (${pt.map(r1)})`);
  // лицо F1: длина вправо, ширина вверх, без зеркала
  const even = ['xyd', 'ydx', 'dxy'].includes(q.ax + tax),
    u = pt[A[q.ax[0]]] - b[A[q.ax[0]]],
    v = pt[A[q.ax[1]]] - b[A[q.ax[1]]];
  const h = { kind, d: k.d, t: k.t || th };
  if (ax === tax) Object.assign(h, { f: dir > 0 === even ? 1 : 2, u: r1(u), v: r1(v), thru: !k.t });
  else if (ax === q.ax[0]) Object.assign(h, { f: 0, side: dir > 0 ? 'u0' : 'u1', u: dir > 0 ? 0 : r1(q.L), v: r1(v) });
  else Object.assign(h, { f: 0, side: dir > 0 ? 'v0' : 'v1', u: r1(u), v: dir > 0 ? 0 : r1(q.Wd) });
  if (h.f && Math.min(u, v, q.L - u, q.Wd - v) - k.d / 2 < 4)
    errs.push(`${q.name}: ${kind} у самого края, до кромки ${r1(Math.min(u, v, q.L - u, q.Wd - v) - k.d / 2)} мм`);
  if (h.f && !h.thru && h.t > th - 3) errs.push(`${q.name}: ${kind} глубже ${th - 3} мм`);
  q.holes.push(h);
}

/* Инструменты сверления и списки соединений и ошибок */
export function makeDrill() {
  const joints = [],
    errs = [];
  const drill = (q, pt, ax, dir, kind) => drillHole(errs, q, pt, ax, dir, kind);
  const J = (kind, pt, ax, dir, len, a, b) => joints.push({ kind, pt, ax, dir, len, a: a.id, b: b ? b.id : a.id });
  // конфирмат: pt на внешней пласти Q, идет по dir в торец P
  const conf = (Q, P, pt, ax, dir) => {
    drill(Q, pt, ax, dir, 'kt');
    drill(P, mv(pt, ax, dir * T), ax, dir, 'ke');
    J('conf', pt, ax, dir, 50, Q, P);
  };
  // эксцентрик: pt в плоскости стыка, dir внутрь P, корпус со стороны hs по оси hax
  const mini = (Q, P, pt, ax, dir, hax, hs) => {
    drill(Q, pt, ax, -dir, 'eb');
    drill(P, pt, ax, dir, 'ee');
    const c = mv(pt, ax, dir * 34),
      b = P.box;
    c[A[hax]] = hs > 0 ? b[A[hax]] + b[A[hax] + 3] : b[A[hax]];
    drill(P, c, hax, -hs, 'eh');
    J('mini', pt, ax, dir, 34, Q, P);
  };
  const dow = (Q, P, pt, ax, dir) => {
    drill(Q, pt, ax, -dir, 'df');
    drill(P, pt, ax, dir, 'de');
    J('dow', mv(pt, ax, -dir * 11), ax, dir, 30, Q, P);
  };
  const screw = (Q, P, pt, ax, dir) => {
    drill(Q, pt, ax, dir, 'sc');
    J('screw', pt, ax, dir, 30, Q, P);
  };
  const anchor = (Q, pt, ax, dir) => {
    drill(Q, pt, ax, dir, 'an');
    J('anchor', pt, ax, dir, 60, Q);
  };
  return { joints, errs, drill, J, conf, mini, dow, screw, anchor };
}
