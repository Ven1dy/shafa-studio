/* Приемка: отклонения фактических размеров детали от проекта */
import { f1, r1 } from '../../base/lib/format.js';

export const TOL = 0.5; // допуск на длину и ширину
export const SQ = 1; // допуск на разность диагоналей
const EPS = 1e-9;

export const diag = v => r1(Math.hypot(v.L, v.W));

/* v - деталь по проекту. fact: длина L, ширина W, разность диагоналей D, отсутствующее поле не проверяется */
export function accept(v, fact) {
  const l = [],
    delta = (x, n) => (typeof x === 'number' ? r1(x - n) : 0),
    size = x => f1(Math.abs(x));
  for (const [x, name] of [
    [delta(fact.L, v.L), 'длина'],
    [delta(fact.W, v.W), 'ширина'],
  ])
    if (Math.abs(x) > TOL + EPS) l.push(`${name} ${x > 0 ? 'больше' : 'меньше'} на ${size(x)} мм`);
  if (typeof fact.D === 'number' && Math.abs(fact.D) > SQ + EPS) l.push(`диагонали отличаются на ${size(fact.D)} мм`);
  return { ok: !l.length, l };
}
