/* Нагрузка на петли и направляющие: вес двери и ящика вместе с вещами против каталога */
import { DENSITY, HINGE } from '../calc/constants.js';
import { r1 } from '../../base/lib/format.js';

/* Blum, каталог 2022/2023, с. 73: число петель, вес двери до, кг, высота двери до, мм. Ширина двери до 600 мм */
const CHART = [
  { n: 2, kg: 6, high: 750 },
  { n: 3, kg: 12, high: 1500 },
  { n: 4, kg: 17, high: 2100 },
  { n: 5, kg: 22, high: 2500 },
];
const WIDE = 600;

/* Пара направляющих, вес ящика вместе с вещами. Hettich KA 5632 350 мм, арт. 9221467: 30 кг.
   Для HAFELE 422.25.258 в тумбе нагрузка в открытых источниках не найдена */
const RAIL = { s: 30, n: null };

const weight = parts => parts.reduce((a, q) => a + (q.box[3] * q.box[4] * q.box[5] * DENSITY[q.mat]) / 1e9, 0);

/* limit: null - каталожного предела нет, тогда ok тоже null. free - сколько еще можно добавить */
const row = (kind, qty, own, load, limit, fits = true) => ({
  kind,
  qty,
  own: r1(own),
  load,
  all: r1(own + load),
  limit,
  free: limit === null ? null : r1(limit - own - load),
  ok: limit === null ? null : fits && own + load <= limit,
});

/* b - расчет WC.build. load: door - ручка и навеска на двери, drawer - вещи в ящике, кг.
   Одинаковые двери и ящики идут одной строкой, вес берется по самому тяжелому.
   Без дверей или ящиков их строки нет */
export function fittings(b, load) {
  const doors = b.parts.filter(q => q.code === 'door');
  return [...(doors.length ? [hinge(doors, load.door)] : []), ...rails(b, load.drawer)];
}

function hinge(doors, load) {
  const top = doors.reduce((a, q) => (weight([q]) > weight([a]) ? q : a)),
    row0 = CHART.find(c => c.n === HINGE.y.length),
    fits = top.L <= row0.high && top.Wd <= WIDE,
    hinges = row('door', doors.length, weight([top]), load, row0.kg, fits);
  hinges.hinges = row0.n;
  hinges.need = CHART.find(c => hinges.all <= c.kg && top.L <= c.high)?.n ?? null;
  return hinges;
}

/* Строка на каждый вид ящиков, которые есть в шкафу */
function rails(b, load) {
  const drawers = {};
  for (const q of b.parts) if (q.move && q.move.t === 'drawer') (drawers[q.move.id] ||= []).push(q);
  return Object.keys(RAIL).flatMap(kind => {
    const own = Object.keys(drawers)
      .filter(id => id[0] === kind)
      .map(id => weight(drawers[id]));
    return own.length
      ? row(kind === 's' ? 'drawer' : 'nightstand', own.length, Math.max(...own), load, RAIL[kind])
      : [];
  });
}
