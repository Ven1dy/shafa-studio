/* Применение остатков листа: запасные детали проекта и простые вещи. Каждый вариант проверен укладкой с пропилом */
import { KERF, MAT, T } from './constants.js';
import { fill } from './nest-pack.js';

/* Детали, которые полезно иметь в запасе, по порядку выбора: сначала полки и детали ящиков */
const SPARE = 'sh sn df ds dp h1 nds ndp nf ns door fix fal1 fal2'.split(' ');
const SHELF_MAX = 800; // длиннее полка 18 мм заметно прогибается

const many = (n, L, W) => Array.from({ length: n }, () => ({ n: 0, L, W }));
const fits = (f, items, grain) => {
  const r = fill([f], items, grain);
  return r.left.length ? null : r.put;
};

/* Полки во всю ширину остатка: длина делится на равные части не больше 800 мм */
function shelves(f, grain) {
  const a = grain ? f.w : Math.max(f.w, f.h),
    b = grain ? f.h : Math.min(f.w, f.h),
    cols = Math.ceil((a + KERF) / (SHELF_MAX + KERF)),
    L = Math.floor((a + KERF) / cols - KERF),
    lines = Math.max(1, Math.floor((b + KERF) / (250 + KERF))),
    W = Math.min(400, Math.floor((b + KERF) / lines - KERF)),
    put = L >= 400 && fits(f, many(cols * lines, L, W), grain);
  return put && { id: 'shelf', name: 'Полки', about: '', put, list: [{ name: 'полка', L, W, qty: cols * lines }] };
}

const BOXES = [600, 500, 400, 300]
  .flatMap(w => [400, 350, 300, 250].flatMap(d => [300, 250, 200, 150].map(h => ({ w, d, h }))))
  .filter(b => b.d <= b.w)
  .sort((a, b) => b.w * b.d * b.h - a.w * a.d * a.h);

/* Самый вместительный короб без крышки: боковины снаружи, дно между стенками */
function box(f, grain) {
  for (const { w, d, h } of BOXES) {
    const list = [
        { name: 'боковина', L: d, W: h, qty: 2 },
        { name: 'стенка', L: w - 2 * T, W: h, qty: 2 },
        { name: 'дно', L: w - 2 * T, W: d - 2 * T, qty: 1 },
      ],
      items = list.flatMap(x => many(x.qty, x.L, x.W)),
      put = fits(f, items, grain);
    if (put) return { id: 'box', name: 'Короб', about: `без крышки, снаружи ${w} x ${d} x ${h} мм`, put, list };
  }
  return null;
}

/* Разделители из ХДФ в ящики гардероба: одна планка вдоль и две поперек, на 6 ячеек */
function dividers(f, rows) {
  const bottom = rows.find(r => r.code === 'db'),
    side = rows.find(r => r.code === 'ds');
  if (!bottom || !side) return null;
  const h = Math.floor((side.cW - T - 15) / 10) * 10, // ниже края ящика на 15 мм и более
    one = [
      { name: 'планка вдоль', L: Math.floor(bottom.cL) - 2, W: h, qty: 1 },
      { name: 'планка поперек', L: Math.floor(bottom.cW) - 2, W: h, qty: 2 },
    ];
  for (let n = bottom.qty; n > 0; n--) {
    const list = one.map(x => ({ ...x, qty: x.qty * n })),
      items = list.flatMap(x => many(x.qty, x.L, x.W)),
      put = fits(f, items, false);
    if (put)
      return {
        id: 'grid',
        name: 'Разделители',
        about: `ящиков: ${n}, в каждом 6 ячеек, планки соединяются пазами`,
        put,
        list,
      };
  }
  return null;
}

/* Остатки материала k от крупного к мелкому (part - доля покупного листа, у остатка своего обрезка 0) и варианты применения uses. Одна запасная деталь каждого вида */
export function spares(rows, sheets, k) {
  const m = MAT[k],
    rects = sheets
      .flatMap((s, i) => s.rest.map((f, j) => ({ k, i, j, f, s, part: s.piece ? 0 : (f.w * f.h) / (m.L * m.W) })))
      .sort((a, b) => b.part - a.part);
  let want = SPARE.map(c => rows.find(r => r.mat === k && r.code === c))
    .filter(Boolean)
    .map(r => ({ n: r.n, L: r.cL, W: r.cW }));
  return rects.map(x => {
    const { put, left } = fill([x.f], want, m.grain),
      list = put.map(q => rows.find(r => r.n === q.n)).sort((a, b) => a.n - b.n);
    want = left;
    const spare = put.length && {
      id: 'spare',
      name: 'Запасные детали',
      about: '',
      put,
      list: list.map(r => ({ n: r.n, name: r.name, L: r.cL, W: r.cW, qty: 1, e: r.e })),
    };
    const own = k === 'H' ? [dividers(x.f, rows)] : [shelves(x.f, m.grain), box(x.f, m.grain)];
    return { ...x, uses: [spare, ...own].filter(Boolean) };
  });
}
