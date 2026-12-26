/* Раскладка деталей по порядку: деталь ставится в самый тесный свободный прямоугольник, остаток делят два реза */
import { KERF } from './constants.js';

const FIT = 0.01; // допуск на погрешность вычислений, мм

const RULES = [
  i => Math.max(i.L, i.W) * 10 + Math.min(i.L, i.W),
  i => (i.L * i.W) / 100,
  i => Math.min(i.L, i.W) * 10 + Math.max(i.L, i.W) / 10,
  i => i.L + i.W,
];

/* Порядок укладки: от крупных к мелким по одному из четырех правил, jit - доля случайного отклонения.
   Одинаковые детали идут подряд, при each = true отклонение у каждой свое */
export function order(items, rule, jit, rnd, each) {
  const kf = {};
  return items
    .map(i => {
      kf[i.n] = (!each && kf[i.n]) || 1 + (rnd() - 0.5) * jit;
      return [RULES[rule](i) * kf[i.n], i];
    })
    .sort((a, b) => b[0] - a[0])
    .map(a => a[1]);
}

/* Место с наименьшим зазором. split 2 сравнивает все листы, остальные берут первый подходящий лист. rnd искажает зазор */
function place(sheets, it, grain, split, rnd) {
  let c = null;
  for (let s = 0; s < sheets.length && !(c && split !== 2 && c.s < s); s++) {
    const free = sheets[s].free;
    for (let f = 0; f < free.length; f++) {
      const F = free[f];
      for (let ro = 0; ro < (grain ? 1 : 2); ro++) {
        const w = ro ? it.W : it.L,
          h = ro ? it.L : it.W;
        if (w > F.w + FIT || h > F.h + FIT) continue;
        let sc = Math.min(F.w - w, F.h - h);
        if (rnd) sc *= 1 + rnd() * 0.3;
        if (!c || sc < c.sc) c = { s, f, w, h, sc };
      }
    }
  }
  return c;
}

/* Деталь в углу свободного прямоугольника: не более двух резов и двух остатков */
function put(S, c, n, split) {
  const F = S.free.splice(c.f, 1)[0],
    dw = F.w - c.w,
    dh = F.h - c.h,
    rw = dw - KERF,
    rh = dh - KERF,
    hz = split === 0 ? rw < rh : split === 1 ? rw >= rh : c.w * rh > c.h * rw,
    cutH = () => dh > 0.05 && S.cuts.push({ x: F.x, y: F.y + c.h, len: hz ? F.w : c.w, v: 0 }),
    cutV = () => dw > 0.05 && S.cuts.push({ x: F.x + c.w, y: F.y, len: hz ? c.h : F.h, v: 1 });
  if (hz) {
    cutH();
    cutV();
  } else {
    cutV();
    cutH();
  }
  S.put.push({ n, x: F.x, y: F.y, w: c.w, h: c.h, done: S.cuts.length });
  if (rw > 0) S.free.push({ x: F.x + c.w + KERF, y: F.y, w: rw, h: hz ? c.h : F.h });
  if (rh > 0) S.free.push({ x: F.x, y: F.y + c.h + KERF, w: hz ? F.w : c.w, h: rh });
}

/* area - рабочее поле листа { x, y, w, h }. Больше limit листов - null. split: 0, 1, 2 - правило
   направления резов, 3 - случайное направление. С rnd место и направление меняются случайно. own - свои обрезки [{ area, piece }]: они стоят в начале списка и в limit не входят */
export function pack(ord, grain, split, area, limit = Infinity, rnd = null, own = []) {
  const sheets = own.map(o => ({ free: [{ ...o.area }], put: [], cuts: [], piece: o.piece }));
  for (const it of ord) {
    const rule = split === 3 ? +(rnd() < 0.5) : split;
    let c = place(sheets, it, grain, rule, rnd);
    if (!c) {
      if (sheets.length - own.length >= limit) return null;
      const ro = !grain && it.W > it.L;
      c = { s: sheets.length, f: 0, w: ro ? it.W : it.L, h: ro ? it.L : it.W };
      if (limit < Infinity) {
        c = place([{ free: [area] }], it, grain, rule);
        if (!c) return null;
        c.s = sheets.length;
      }
      sheets.push({ free: [{ ...area }], put: [], cuts: [] });
    }
    put(sheets[c.s], c, it.n, rule);
  }
  return sheets;
}

/* Детали в свободные прямоугольники листа, лист не меняется. left - детали, которым не хватило места */
export function fill(free, items, grain) {
  let best = null;
  for (let t = 0; t < 12; t++) {
    const S = { free: free.map(f => ({ ...f })), put: [], cuts: [] },
      left = [];
    for (const it of order(items, t % 4, 0, () => 0.5)) {
      const c = place([S], it, grain, 2);
      if (c) put(S, c, it.n, t >> 2);
      else left.push(it);
    }
    if (!best || left.length < best.left.length) best = { put: S.put, left };
    if (!left.length) break;
  }
  return best;
}
