/* Заказ в цех: строки раскроя, кромка по сторонам, отверстия, вырезы и проверка перед выгрузкой */
import { ceil } from '../../base/lib/format.js';
import { WC } from '../calc/index.js';
import { faces, partFile, thick } from './cnc.js';

/* Стороны лица A, как на карте отверстий: длина по горизонтали, ноль слева внизу. at - место стороны в v.E */
const SIDES = [
  { id: 'v1', name: 'верх', at: 1 },
  { id: 'v0', name: 'низ', at: 0 },
  { id: 'u0', name: 'лево', at: 2 },
  { id: 'u1', name: 'право', at: 3 },
];

function hole(v, h) {
  const side = SIDES.find(s => s.id === h.side);
  return {
    kind: h.kind,
    face: side ? 'торец ' + side.name : h.f === 2 ? 'сторона B' : 'сторона A',
    x: h.f === 2 ? WC.r1(v.L - h.u) : h.u,
    y: h.v,
    d: h.d,
    t: h.thru ? 'насквозь' : h.t,
  };
}

/* Одно исполнение - одна строка заказа: у зеркальных деталей кромка и отверстия на разных сторонах */
const line = v => ({
  v,
  key: v.key,
  name: v.name,
  tag: v.tag,
  mat: v.mat,
  th: thick(v.mat),
  L: v.L,
  W: v.W,
  cL: v.row.cL,
  cW: v.row.cW,
  qty: v.qty,
  grain: WC.MAT[v.mat].grain,
  edges: SIDES.map(s => ({ side: s.name, k: v.E[s.at], len: s.at < 2 ? v.L : v.W })),
  holes: v.holes.map(h => hole(v, h)),
  cuts: v.cut.map(c => ({ side: c.v < 1 ? 'низ' : 'верх', x: c.u, len: c.w, deep: c.h })),
  files: faces(v).map(f => partFile(v, f)),
});

const sum = (list, f) => list.reduce((a, x) => a + f(x), 0);

/* Метраж кромки по сторонам строк, округление как в WC.totals */
function edgeLength(lines) {
  const m = {};
  for (const l of lines) for (const e of l.edges) if (e.k) m[e.k] = (m[e.k] || 0) + (e.len * l.qty) / 1000;
  return Object.keys(WC.EDGE)
    .filter(k => m[k])
    .map(k => ({ k, m: ceil(m[k] * 10) / 10, buy: ceil(m[k] * 1.1) }));
}

/* keep(kind) - какие отверстия сверлит цех, по умолчанию все, остальные перечислены в skip. notch - вырезы делает цех.
   own - прочие работы заказчика для титула: [название, объем] */
export function order(b, sheets, { keep = () => true, notch = true, own = [] } = {}) {
  const variants = b.variants.map(v => ({
      ...v,
      holes: v.holes.filter(h => keep(h.kind)),
      cut: notch ? v.cut : [],
    })),
    lines = WC.MK.flatMap(k => variants.filter(v => v.mat === k).map(line)),
    skip = {};
  for (const v of b.variants) for (const h of v.holes) if (!keep(h.kind)) skip[h.kind] = (skip[h.kind] || 0) + v.qty;
  return {
    b: { ...b, variants },
    sheets,
    lines,
    skip,
    own,
    edges: edgeLength(lines),
    pcs: sum(lines, l => l.qty),
    drilled: sum(lines, l => l.qty * l.holes.length),
    sideDrilled: sum(lines, l => l.qty * l.holes.filter(h => h.face.startsWith('торец')).length),
    notches: sum(lines, l => l.qty * l.cuts.length),
  };
}

/* Причины не отправлять заказ: ошибки расчета и детали больше листа. Пустой список - причин нет */
export function orderCheck(b) {
  const bad = [...new Set(b.errs)].map(e => 'Ошибка расчета. ' + e);
  for (const r of b.rows) {
    const m = WC.MAT[r.mat],
      L = m.L - 2 * WC.TRIM,
      W = m.W - 2 * WC.TRIM,
      fits = (l, w) => l <= L + 0.01 && w <= W + 0.01;
    if (!fits(r.cL, r.cW) && (m.grain || !fits(r.cW, r.cL)))
      bad.push(`№${r.n} ${r.name}: ${r.cL} x ${r.cW} мм не помещается на лист, после обрезки края ${L} x ${W} мм.`);
  }
  return bad;
}
