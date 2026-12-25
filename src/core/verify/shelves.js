/* Прогиб полок шкафа под заданным весом */
import { T } from '../calc/constants.js';
import { r1 } from '../../base/lib/format.js';
import { beam, G9, KD, LIM } from './beam.js';
import { plate } from './plate.js';

const memo = {};

/* Прогиб длинной полки от 1 кг: опора у стены и по бокам, с крышкой модуля связана перегородками.
   rib - момент инерции царги под передней кромкой, мм4, twin - места перегородок в долях длины */
function longShelf(a, depth, rib, twin) {
  const key = [a, depth, rib, twin].join();
  return (memo[key] ||= plate(a, depth, T, {
    back: true,
    twin,
    q: G9 / (a * depth),
    rib,
  }));
}

/* Где ищется наибольший прогиб передней кромки: четверти длины и середины секций */
const peaks = walls => [0.25, 0.5, 0.75, ...Array.from({ length: walls + 1 }, (_, i) => (i + 0.5) / (walls + 1))];

/* Форма изгиба балки под равномерной нагрузкой: 1 в середине пролета */
const curve = s => (16 / 5) * (s - 2 * s ** 3 + s ** 4);

/* b - расчет WC.build. load: kg на каждой боковой полке, on2 на длинной полке модуля 2, rib - учитывать царгу под ней.
   Царга проекта - деталь с кодом cf, false дает расчет без нее.
   Результат на полку: now прогиб сразу, late со временем, lim предел, max вес до предела, at форма прогиба.
   Штанга закреплена на боковинах и полку не нагружает */
export function shelves(b, load) {
  const front = b.parts.find(q => q.code === 'cf'),
    inertia = load.rib && front ? (front.box[5] * front.box[4] ** 3) / 12 : 0,
    walls = b.parts.filter(q => q.code === 'per');
  return b.parts
    .filter(q => ['sh', 'sn', 'p2'].includes(q.code))
    .map(q => {
      const big = q.code === 'p2',
        [x0, , , w, , d] = q.box,
        L = big ? w : d,
        kg = big ? load.on2 : load.kg,
        twin = walls.map(a => (a.box[0] + a.box[3] / 2 - x0) / w),
        long = big && longShelf(w, d, inertia, twin),
        unit = big ? Math.max(...peaks(walls.length).map(k => long(w * k, d))) : beam(1, L, w, T),
        lim = L / LIM,
        late = unit * kg * (1 + KD);
      return {
        id: q.id,
        big,
        L,
        now: r1(unit * kg),
        late: r1(late),
        lim: r1(lim),
        max: Math.floor(lim / (unit * (1 + KD))),
        k: late / lim,
        at: big ? (x, y) => long(x, y) * kg * (1 + KD) : y => late * curve(y / L),
      };
    });
}
