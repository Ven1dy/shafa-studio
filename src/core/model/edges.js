/* Метраж кромки по видам */
import { ceil } from '../../base/lib/format.js';
import { EDGE } from './materials.js';

export function edges(rows) {
  const a = {};
  for (const r of rows)
    r.e.forEach((k, i) => {
      if (k) a[k] = (a[k] || 0) + ((i < 2 ? r.L : r.W) * r.qty) / 1000;
    });
  return Object.keys(EDGE)
    .filter(k => a[k])
    .map(k => ({ k, name: EDGE[k].name, m: ceil(a[k] * 10) / 10, buy: ceil(a[k] * 1.1) }));
}
