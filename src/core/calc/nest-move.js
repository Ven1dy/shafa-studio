/* Можно ли убрать лист: перенос скрытых деталей на свободное место листов другого цвета той же толщины */
import { KERF, MAT, TRIM } from './constants.js';
import { need, nest, sheetCount } from './nest.js';
import { fill } from './nest-pack.js';

/* Что можно переносить: сначала детали, которых не видно в собранном шкафу (каркас фальшпанели, царги, дно ящиков),
   затем стенки ящиков, видимые только при открытом ящике */
const HIDDEN = ['kf1', 'kf2', 'kf3', 'kf4', 'cz', 'ca', 'db'];
const INNER = ['ds', 'dp'];
const THIN = 'H'; // ХДФ 3 мм не заменяет плиту 18 мм
const TRIES = 40; // раскладок на одну проверку: проверок до семи

const field = k => (MAT[k].L - 2 * TRIM + KERF) * (MAT[k].W - 2 * TRIM + KERF);
const sum = (l, f) => l.reduce((a, x) => a + f(x), 0);

/* Укладка деталей на свободное место листов других материалов, листы не меняются */
function settle(sheets, k, parts) {
  const moved = [];
  let left = parts.flatMap(r => Array.from({ length: r.qty }, () => ({ n: r.n, L: r.cL, W: r.cW })));
  for (const to of Object.keys(sheets).filter(x => x !== k && x !== THIN))
    sheets[to].forEach((s, i) => {
      const f = fill(s.free, left, false); // скрытая деталь: направление рисунка не важно
      moved.push(...f.put.map(q => ({ ...q, k: to, i })));
      left = f.left;
    });
  return moved.sort((a, b) => b.w * b.h - a.w * a.h);
}

/* Наименьшее число перенесенных деталей moved, при котором лист освобождается, и новые листы after. null - не освобождается */
function plan(rows, sheets, k, parts) {
  const moved = settle(sheets, k, parts),
    limit = sheets[k].length - 1,
    without = c => rows.map(r => ({ ...r, qty: r.qty - moved.slice(0, c).filter(q => q.n === r.n).length })),
    works = c => need(without(c), k) <= limit && sheetCount(without(c), k, TRIES) <= limit;
  let lo = 0,
    hi = moved.length;
  if (!hi || !works(hi)) return null;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (works(mid)) hi = mid;
    else lo = mid;
  }
  return {
    moved: moved.slice(0, hi),
    after: nest(without(hi), k, TRIES),
    inner: parts.some(r => INNER.includes(r.code)),
  };
}

/* По каждому материалу плиты: листов n, нужно по площади need (в листах), освободить must, свободно room, м2.
   has - есть скрытые детали, plan - подтвержденный раскладкой перенос или null */
export function fewer(rows, sheets) {
  const keys = Object.keys(sheets).filter(k => k !== THIN),
    size = Object.fromEntries(keys.map(k => [k, need(rows, k)])),
    pick = (k, codes) => rows.filter(r => r.mat === k && codes.includes(r.code)),
    area = l => sum(l, r => (r.cL + KERF) * (r.cW + KERF) * r.qty) / 1e6;
  return keys.map(k => {
    const n = sheets[k].length,
      must = ((size[k] - n + 1) * field(k)) / 1e6,
      room = sum(
        keys.filter(x => x !== k),
        x => ((sheets[x].length - size[x]) * field(x)) / 1e6,
      ),
      can = l => n > 1 && must <= Math.min(room, area(l)) && plan(rows, sheets, k, l);
    return {
      k,
      n,
      need: size[k],
      must,
      room,
      has: pick(k, HIDDEN).length > 0,
      plan: can(pick(k, HIDDEN)) || can(pick(k, [...HIDDEN, ...INNER])) || null,
    };
  });
}
