/* Раскрой: гильотинный, с записью каждого реза */
import { MAT, TRIM, KERF } from './constants.js';

/* Раскрой: гильотинный, с записью каждого реза */
export function nest(rows, key, tries) {
  const m = MAT[key],
    SL = m.L - 2 * TRIM,
    SW = m.W - 2 * TRIM,
    items = [];
  for (const r of rows) if (r.mat === key) for (let i = 0; i < r.qty; i++) items.push({ n: r.n, L: r.cL, W: r.cW });
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  let best = null;
  for (let t = 0; t < (tries || 300); t++) {
    const rule = t % 4,
      split = (t >> 2) % 3,
      jit = t < 12 ? 0 : 0.35,
      kf = {};
    const big = i =>
      [
        Math.max(i.L, i.W) * 10 + Math.min(i.L, i.W),
        (i.L * i.W) / 100,
        Math.min(i.L, i.W) * 10 + Math.max(i.L, i.W) / 10,
        i.L + i.W,
      ][rule];
    const ord = items
        .map(i => {
          kf[i.n] = kf[i.n] || 1 + (rnd() - 0.5) * jit;
          return [big(i) * kf[i.n], i];
        })
        .sort((a, b) => b[0] - a[0])
        .map(a => a[1]),
      sheets = [];
    for (const it of ord) {
      let c = null;
      for (let s = 0; s < sheets.length && !(c && split !== 2 && c.s < s); s++)
        sheets[s].free.forEach((F, f) => {
          for (const ro of m.grain ? [0] : [0, 1]) {
            const w = ro ? it.W : it.L,
              h = ro ? it.L : it.W;
            if (w <= F.w + 0.01 && h <= F.h + 0.01) {
              const sc = Math.min(F.w - w, F.h - h);
              if (!c || sc < c.sc) c = { s, f, w, h, sc };
            }
          }
        });
      if (!c) {
        sheets.push({ free: [{ x: TRIM, y: TRIM, w: SL, h: SW }], put: [], cuts: [] });
        const ro = !m.grain && it.W > it.L;
        c = { s: sheets.length - 1, f: 0, w: ro ? it.W : it.L, h: ro ? it.L : it.W };
      }
      const S = sheets[c.s],
        F = S.free.splice(c.f, 1)[0],
        dw = F.w - c.w,
        dh = F.h - c.h,
        rw = dw - KERF,
        rh = dh - KERF,
        hz = split === 0 ? rw < rh : split === 1 ? rw >= rh : c.w * rh > c.h * rw;
      const cutH = () => dh > 0.05 && S.cuts.push({ x: F.x, y: F.y + c.h, len: hz ? F.w : c.w, v: 0 }),
        cutV = () => dw > 0.05 && S.cuts.push({ x: F.x + c.w, y: F.y, len: hz ? c.h : F.h, v: 1 });
      if (hz) {
        cutH();
        cutV();
      } else {
        cutV();
        cutH();
      }
      S.put.push({ n: it.n, x: F.x, y: F.y, w: c.w, h: c.h, done: S.cuts.length });
      if (rw > 0) S.free.push({ x: F.x + c.w + KERF, y: F.y, w: rw, h: hz ? c.h : F.h });
      if (rh > 0) S.free.push({ x: F.x, y: F.y + c.h + KERF, w: hz ? F.w : c.w, h: rh });
    }
    const last = sheets[sheets.length - 1].put.reduce((a, b) => a + b.w * b.h, 0),
      nc = sheets.reduce((a, s) => a + s.cuts.length, 0),
      score = sheets.length * 1e8 + last + nc * 2e4;
    if (!best || score < best.score) best = { score, sheets };
  }
  for (const s of best.sheets) {
    s.used = s.put.reduce((a, b) => a + b.w * b.h, 0) / (m.L * m.W);
    s.cuts = [
      { x: 0, y: TRIM, len: m.L, v: 0, trim: 1 },
      { x: 0, y: m.W - TRIM, len: m.L, v: 0, trim: 1 },
      { x: TRIM, y: 0, len: m.W, v: 1, trim: 1 },
      { x: m.L - TRIM, y: 0, len: m.W, v: 1, trim: 1 },
      ...s.cuts,
    ];
    s.put.forEach(q => (q.done += 4));
    s.len = s.cuts.reduce((a, c) => a + c.len, 0) / 1000;
    s.rest = s.free.filter(f => f.w > 250 && f.h > 250).sort((a, b) => b.w * b.h - a.w * a.h);
  }
  return best.sheets;
}
