/* Допустимый состав шкафа: число ящиков, перегородок и дверей */
import { WC } from '../calc/index.js';
import { f1 } from '../../base/lib/format.js';
import { shelves } from './shelves.js';

const NEED = 20; // кг, которые длинная полка держит в пределах прогиба
const memo = {};

/* Сколько кг держит длинная полка с царгой при таком числе перегородок */
const holds = (niche, walls) =>
  (memo[[niche, walls]] ??= shelves(WC.build({ niche, walls }), { kg: 0, on2: 0, rib: true }).find(q => q.big).max);

/* Дверь на весь проход: ширина, мм, и вес, кг. Плита 18 мм, 680 кг/м3 */
function single(niche) {
  const width = niche - 2 - 806;
  return { width, kg: (width * 2089 * 18 * 680) / 1e9 };
}

/* Почему состав не подходит, пустая строка - подходит. p - размеры и состав, как в WC.build */
export function mixWhy(p) {
  const whole = (v, max) => Number.isInteger(v) && v >= 0 && v <= max;
  if (!Array.isArray(p.drawers) || p.drawers.length !== 2 || !p.drawers.every(n => whole(n, 5)))
    return 'В боковом модуле от 0 до 5 ящиков';
  if (!whole(p.walls, 3)) return 'Перегородок от 0 до 3';
  if (p.doors === 1) {
    const { width, kg } = single(p.niche);
    return `Одна дверь ${f1(width)} мм весит ${f1(kg)} кг и нагружает петли в 4 раза сильнее, чем каждая из двух`;
  }
  if (p.doors !== 0 && p.doors !== 2) return 'Две двери или без дверей';
  const max = p.walls ? NEED : holds(p.niche, 0);
  return max < NEED ? `Без перегородки длинная полка держит ${max} кг, нужно не меньше ${NEED}` : '';
}
