/* Подготовка деталей, кромки и отверстий для фильма */
import { WC } from '../../../core/calc/index.js';
import { FX } from '../../../base/fx/index.js';
import { hash, cl } from '../../../base/fx/math.js';
import { axes, basis, spot, kindOf } from '../single/axes.js';
import { V } from '../scene.js';
import { CUT0, CUTD, YB, TL, FLIP } from '../timeline.js';

/* Поворот детали из положения в шкафу в положение на листе. rot - деталь лежит длиной поперек листа */
function sheetTurn(a, rot) {
  const N = basis(...(rot ? [V(0, 0, -1), V(-1, 0, 0), V(0, 1, 0)] : [V(1, 0, 0), V(0, 0, -1), V(0, 1, 0)])).multiply(
    basis(a.u, a.v, a.n).transpose(),
  );
  return new THREE.Quaternion().setFromRotationMatrix(N);
}

/* Отверстия детали номер i с местом и видом, каждое добавляется в общий список holes */
function partHoles(q, a, i, holes) {
  return q.holes.map(h => {
    const x = Object.assign(spot(h, a), { h, i, kind: kindOf(h) });
    holes.push(x);
    return x;
  });
}

/* Деталь номер i: место на листе, в разборке и в шкафу, время отделения от листа и установки */
function partItem({ b, bs, slot, sd, st, holes }, m, i) {
  const u = m.userData,
    q = u.q,
    a = axes(q),
    [bi, p] = (slot[q.n] || []).shift() || [0, { x: 0, y: 0, w: a.l, h: a.w, done: 0 }],
    o = bs[bi],
    rot = Math.abs(p.w - b.rows[q.n - 1].cL) > 0.5,
    nq = sheetTurn(a, rot),
    pull = FX.pull(b, q),
    h0 = hash(i * 3.1 + 1),
    n = u.n || 1;
  const fr = o.cum[Math.max(0, Math.min(o.cum.length - 1, p.done))] / o.cum[o.cum.length - 1],
    td = CUT0 + CUTD * Math.pow(fr, 1 / 1.45),
    ts = st[u.add][0] + (n > 1 ? ((u.k - 1) / n) * sd * 0.55 : 0),
    hs = partHoles(q, a, i, holes);
  return {
    m,
    q,
    a,
    c: V(...u.c),
    bp: V(u.c[0] + pull[0], u.c[1] + pull[1], u.c[2] + pull[2]),
    b2: V(
      u.c[0] + pull[0] + (q.layer === 'doors' ? 1950 : 0),
      u.c[1] + pull[1],
      u.c[2] + pull[2] - (q.layer === 'doors' ? 700 : 0),
    ),
    np: V(o.cx + p.x + p.w / 2 - o.m.L / 2, YB + o.t / 2, o.cz + p.y + p.h / 2 - o.m.W / 2),
    nq,
    o,
    td,
    ts,
    lag: FX.lag(q),
    sg: h0,
    tw: (hash(i) - 0.5) * 0.5,
    flip: hs.some(x => x.h.f === 2),
    fa: rot ? V(0, 0, 1) : V(1, 0, 0),
    hw: a.w / 2,
    mv: q.move,
  };
}

/* Кромка детали номер i: полоса на каждую сторону с кромкой, t0 - время наклейки */
function partStrips(it, i, strips) {
  const { q, a } = it;
  ['v0', 'v1', 'u0', 'u1'].forEach((sd, k) => {
    if (!q.e[k]) return;
    const al = k < 2 ? 'u' : 'v',
      cr = k < 2 ? 'v' : 'u',
      len = k < 2 ? a.l : a.w,
      sg = k % 2 ? 1 : -1;
    strips.push({
      i,
      al: a[al],
      cr: a[cr],
      n: a.n,
      len,
      off: (sg * (k < 2 ? a.w : a.l)) / 2,
      t: a.t,
      th: WC.EDGE[q.e[k]].t,
      k,
      t0: TL[3] + 1.1 + (cl((it.np.x + 3700) / 9000) * 0.55 + k * 0.11 + it.sg * 0.12) * 3.6,
    });
  });
}

/* Детали: места на листе, в разборке и в шкафу; отверстия и кромка */
export function loadParts({ b, ms, X, bs, slot, sd, st, holes, strips }) {
  ms.forEach((m, i) => {
    const it = partItem({ b, bs, slot, sd, st, holes }, m, i);
    partStrips(it, i, strips);
    X.push(it);
  });
}

/* Порядок сверления: волна слева направо, сначала лицо и торцы, потом оборот */
export function orderHoles(X, holes) {
  // порядок сверления: волна слева направо, сначала лицо и торцы, потом оборот
  for (const h of holes) {
    const w = cl((X[h.i].np.x + 3700) / 9000),
      r = hash(h.p.x + h.p.z * 3 + h.i);
    h.s = h.h.f === 2 ? 1 : 0;
    h.o = w * 0.86 + r * 0.14;
  }
  for (const s of [0, 1]) {
    const l = holes.filter(h => h.s === s).sort((x, y) => x.o - y.o),
      t0 = s ? FLIP + 1.7 : TL[4] + 0.5,
      d = s ? TL[5] - FLIP - 2.1 : FLIP - TL[4] - 0.9;
    l.forEach((h, j) => (h.t = t0 + (d * j) / l.length));
  }
  holes.sort((x, y) => x.t - y.t);
}
