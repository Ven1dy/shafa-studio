/* Итоги: отверстия, крепеж, резы, вес, кромка, скобы */
import { DENSITY, MK } from './constants.js';
import { KIND } from './kinds.js';
import { bought, size } from './sheet.js';
import { WM } from '../model/index.js';

/* Скобы: шаг 100 мм, минимум по одной у каждого края */
const row = (l, step) => Math.floor((l - 40) / (step || 100)) + 1;

export function staplesAt(b) {
  const w = b.W,
    count = f => b.parts.filter(f).length,
    // нижняя задняя стенка: нижние полки и вторая половина торца полки 1010
    low = count(q => q.code === 'sn') + count(q => /^h[34]$/.test(q.code));
  return {
    sides: low * row(534) + count(q => q.code === 'sh') * row(552), // модули 1 и 3
    back: 2 * row(w - 4) + 2 * row(472) + 2 * row(w - 36), // модуль 2
  };
}

export function staples(b) {
  const { sides, back } = staplesAt(b);
  return sides + back;
}

export function totals(b, sheets) {
  const cnt = {},
    j = {};
  for (const q of b.parts) for (const h of q.holes) cnt[h.kind] = (cnt[h.kind] || 0) + 1;
  for (const q of b.joints) j[q.kind] = (j[q.kind] || 0) + 1;
  const holes = Object.keys(KIND)
    .filter(k => cnt[k])
    .map(k => Object.assign({ k, qty: cnt[k] }, KIND[k]));
  const area = {};
  for (const r of b.rows) area[r.mat] = (area[r.mat] || 0) + (r.L * r.W * r.qty) / 1e6;
  const share = (k, f) => sheets[k].reduce((a, s) => a + size(s, k).L * size(s, k).W * f(s), 0);
  // sheets - покупные листы, own - использованные свои обрезки. Резы и занятая доля - по всем
  const cuts = MK.map(k => ({
    k,
    sheets: bought(sheets[k]).length,
    own: sheets[k].length - bought(sheets[k]).length,
    cuts: sheets[k].reduce((a, s) => a + s.cuts.length, 0),
    len: sheets[k].reduce((a, s) => a + s.len, 0),
    used: share(k, s => s.used) / share(k, () => 1),
    area: area[k],
    kg: area[k] * (k === 'H' ? 0.003 : 0.018) * DENSITY[k],
  }));
  return {
    holes,
    drilled: holes.reduce((a, h) => a + h.qty, 0),
    j,
    cuts,
    staples: staples(b),
    notches: b.parts.reduce((a, q) => a + q.cutouts.length, 0),
    pcs: b.parts.length,
    doors: b.parts.filter(q => q.code === 'door').length,
    drawers: b.parts.filter(q => q.code === 'df').length,
    edges: WM.edges(b.rows),
  };
}
