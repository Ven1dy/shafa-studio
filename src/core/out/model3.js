/* Сетки, материалы и движение для 3D-файлов */
import { WC } from '../calc/index.js';
import { r5 } from './units.js';

/* ---------- 3D: метры, начало на полу по центру шкафа ---------- */
const LIN = v => {
  v /= 255;
  return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
};

const rgb = h => [1, 3, 5].map(i => r5(LIN(parseInt(h.slice(i, i + 2), 16))));

const X3 = {
  handle: ['Ручка', 'K'],
  leg: ['Опора', 'K'],
  bar: ['Штанга', 'S'],
  sock: ['Розетки', 'W'],
  wire: ['Вывод провода', 'K'],
};

const STEP = 0.1;
export const END = 12;

const ez = x => {
  x = Math.max(0, Math.min(1, x));
  return x * x * (3 - 2 * x);
};

// доля открытия в момент t: сначала двери, потом ящики по очереди, обратно в том же порядке
export const phase = (id, t) =>
  id[0] === 'd'
    ? ez((t - 1) / 1.6) * (1 - ez((t - 9.4) / 1.6))
    : (i => ez((t - 3 - i * 0.22) / 1.1) * (1 - ez((t - 6.6 - i * 0.22) / 1.1)))(+id[2]);

function box3(B, q, org) {
  // 24 вершины: рисунок вдоль длины детали, как в 3D на портале
  const lo = [B[0], B[1], -(B[2] + B[5])],
    hi = [B[0] + B[3], B[1] + B[4], -B[2]],
    P = [],
    N = [],
    U = [],
    I = [],
    ax = q.ax ? 'xyd'.indexOf(q.ax[0]) : 1,
    wall = q.layer === 'panel',
    off = wall ? 0 : ((q.n || 0) * 211) % 900;
  for (let a = 0; a < 3; a++)
    for (const s of [1, -1]) {
      const u = (a + 1) % 3,
        v = (a + 2) % 3,
        k = P.length / 3,
        o = [0, 1, 2].filter(i => i !== a),
        l = o.includes(ax) ? ax : o[0],
        w = o.find(i => i !== l);
      for (const [i, j] of s > 0
        ? [
            [0, 0],
            [1, 0],
            [1, 1],
            [0, 1],
          ]
        : [
            [0, 0],
            [0, 1],
            [1, 1],
            [1, 0],
          ]) {
        const p = [0, 0, 0];
        p[a] = s > 0 ? hi[a] : lo[a];
        p[u] = i ? hi[u] : lo[u];
        p[v] = j ? hi[v] : lo[v];
        P.push(...p.map((c, n) => r5((c - org[n]) / 1000)));
        N.push(...[0, 1, 2].map(n => (n === a ? s : 0)));
        U.push(r5((p[w] + off) / 1300), r5((p[l] + (wall ? 40 : off)) / 1300));
      }
      I.push(k, k + 1, k + 2, k, k + 2, k + 3);
    }
  return { P, N, U, I };
}

export function parts3(b, all) {
  const G = {},
    O = [],
    skip = l => !all && (l === 'panel' || l === 'tumba'),
    of = m => {
      if (!m || m.id === 'n') return '';
      if (!G[m.id]) G[m.id] = { id: m.id, m, o: m.t === 'door' ? [m.px, 0, 0] : [0, 0, 0] };
      return m.id;
    };
  const put = (q, name, mat, bx) => {
    const g = of(q.move),
      org = g ? G[g].o : [0, 0, 0],
      S = { P: [], N: [], U: [], I: [] };
    for (const B of bx) {
      const c = box3(B, q, org),
        k = S.P.length / 3;
      S.P.push(...c.P);
      S.N.push(...c.N);
      S.U.push(...c.U);
      S.I.push(...c.I.map(i => i + k));
    }
    O.push({ name, mat, g, S });
  };
  for (const q of b.parts) if (!skip(q.layer)) put(q, `${q.n} ${q.name}`, q.mat, WC.boxes(q));
  for (const e of b.m.extra) if (all || !['sock', 'wire'].includes(e.k)) put(e, X3[e.k][0], X3[e.k][1], [e.box]);
  return { G: Object.values(G), O, root: [-b.W / 2000, 0, WC.DEEP / 2000] };
}

export const MATS = t => {
  t = t || {};
  const p = (k, h, r, m) => {
    const d = WC.MAT[k] && WC.MAT[k].decor,
      c = t[k] || (d ? (d.oak ? '' : d.color) : h);
    return { k, rgb: c ? rgb(c) : [1, 1, 1], tex: !c, r, m: m || 0 };
  };
  return [
    p('F', '#ecddc8', 0.5),
    p('B', '#707070', 0.55),
    p('D', '', 0.62),
    p('H', '#7a7a7a', 0.85),
    p('K', '#1b1a19', 0.45),
    p('S', '#c4c6c8', 0.25, 0.9),
    p('W', '#f4f3f0', 0.4),
  ];
};

const NM = { F: 'Ваниль 1301', B: 'Антрацит', D: 'Дуб K537', H: 'ХДФ', K: 'Черный', S: 'Сталь', W: 'Белый' };
export const matName = k => (WC.MAT[k] && WC.MAT[k].decor ? WC.MAT[k].short : NM[k]);
export const TT = [...Array(Math.round(END / STEP) + 1)].map((_, i) => r5(i * STEP));
const GN = { dl: 'Левая дверь', dr: 'Правая дверь' };
export const gname = g => GN[g.id] || `Ящик ${+g.id[2] + 1} ${g.id[1] === '0' ? 'слева' : 'справа'}`;
