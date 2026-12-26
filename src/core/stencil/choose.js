/* Шаблоны отверстий: выбор кромки или угла для каждой группы. Одинаковые группы получают один шаблон */
import { place, SIDES } from './frames.js';
import { paper } from './paper.js';

const NEAR = 75; // угол ближе этого к группе виден на шаблоне, размечать место не нужно
const CLOSE = 30; // ряд ближе этого к параллельной кромке отсчитывается от нее
const REACH = 230; // дальше от кромки одиночное отверстие размечать шаблоном неудобно
const MANY = 8; // при таком числе мест угловой шаблон печатается отдельно

const fits = t => paper(t) !== null;
const low = t => Math.min(...t.holes.map(h => h.n));
const byKey = (a, b) => (a.key < b.key ? -1 : 1);

/* Кромки, от которых шаблон достает до всех отверстий группы. Если одной мало, ряд делится между противоположными,
   общее отверстие остается в обоих шаблонах и показывает, что они приложены верно */
function across(v, group, sides) {
  const all = sides.map(s => place(v, s, group, false)).filter(fits);
  if (all.length) return [all.sort(byKey)[0]];
  const half = sides.map(s => {
      const near = group.filter(h => {
        const n = o => place(v, o, [h], false).holes[0].n,
          other = sides.find(o => o !== s);
        return n(s) <= n(other) + 0.05;
      });
      return near.length ? place(v, s, near, false) : null;
    }),
    both = half.filter(Boolean);
  for (const t of both)
    t.common = t.group
      .filter(h => both.every(o => o.group.includes(h)))
      .map(h => place(v, t.side, [h], false).holes[0].n);
  return both.every(fits) ? both : null;
}

/* Варианты привязки к кромке, лучший первым. Вариант - список приложений, которые вместе покрывают группу */
function ways(v, group) {
  const sides = Object.keys(SIDES)
      .map(s => place(v, s, group, false))
      .sort((a, b) => low(a) - low(b) || byKey(a, b)),
    near = sides[0],
    same = k => group.every(h => Math.abs(h[k] - group[0][k]) < 0.05),
    row = group.length > 1 && (same('x') ? ['bottom', 'top'] : same('y') ? ['left', 'right'] : null);
  if (!row) return sides.filter(fits).map(t => [t]);
  const cross = across(v, group, row),
    along = !row.includes(near.side) && low(near) <= CLOSE && fits(near) ? [near] : null;
  return [along, cross, ...sides.filter(fits).map(t => [t])].filter(Boolean);
}

function corner(v, group) {
  return Object.keys(SIDES)
    .map(s => place(v, s, group, true))
    .filter(t => low(t) <= NEAR && Math.min(...t.holes.map(h => h.a)) <= NEAR && fits(t))
    .sort(byKey)[0];
}

/* Одиночные отверстия: привязки выбираются так, чтобы шаблонов было меньше, при равенстве - от ближней кромки */
function shareSingles(list) {
  const chosen = {};
  let left = list;
  while (left.length) {
    const by = {};
    for (const g of left) for (const [t] of g.edge) if (low(t) <= REACH) (by[t.key] = by[t.key] || []).push([g, t]);
    const best = Object.values(by).sort((a, b) => b.length - a.length || low(a[0][1]) - low(b[0][1]))[0];
    if (!best) break;
    chosen[best[0][1].key] = 0;
    left = left.filter(g => !best.some(([x]) => x === g));
  }
  // из выбранных привязок отверстие берет ближнюю
  for (const g of list) {
    const way = g.edge.find(([t]) => t.key in chosen);
    if (!way) continue;
    g.edge = [way];
    chosen[way[0].key]++;
  }
  for (const g of list) g.shared = g.edge.length > 0 && chosen[g.edge[0][0].key] > 1;
}

/* groups: [{ v, face, group }] -> к каждой добавляется uses - приложения шаблонов, пустой список - без шаблона */
export function choose(groups) {
  const list = groups.map(g => ({ ...g, edge: ways(g.v, g.group), corner: corner(g.v, g.group) })),
    known = new Set(),
    count = {};
  for (const g of list) if (g.corner) count[g.corner.key] = (count[g.corner.key] || 0) + g.v.qty;
  const often = g => g.corner && count[g.corner.key] >= MANY;
  shareSingles(list.filter(g => g.group.length === 1 && !often(g)));
  for (const g of list) if (!g.corner) for (const t of g.edge[0] || []) known.add(t.key);
  return list.map(g => {
    if (!g.corner) return { ...g, uses: g.edge[0] || [] };
    if (often(g)) return { ...g, uses: [g.corner] };
    // мест мало, а шаблон для кромки нужен и другим отверстиям: отдельный угловой не печатается
    const have = g.shared ? g.edge[0] : g.edge.find(w => w.every(t => known.has(t.key)));
    return { ...g, uses: have || [g.corner] };
  });
}
