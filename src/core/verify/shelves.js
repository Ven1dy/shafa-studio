/* Прогиб полок шкафа под заданным весом */
import { T } from '../calc/constants.js';
import { r1 } from '../../base/lib/format.js';
import { beam, G9, KD, LIM } from './beam.js';
import { plate } from './plate.js';

const memo = {};

/* Прогиб длинной полки от 1 кг: опора у стены и по бокам, с крышкой модуля связана перегородкой.
   rib - момент инерции царги под передней кромкой, мм4 */
function longShelf(a, depth, rib) {
  const key = [a, depth, rib].join();
  return (memo[key] ||= plate(a, depth, T, {
    back: true,
    twin: true,
    q: G9 / (a * depth),
    rib,
  }));
}

/* Форма изгиба балки под равномерной нагрузкой: 1 в середине пролета */
const curve = s => (16 / 5) * (s - 2 * s ** 3 + s ** 4);

/* b - расчет WC.build. load: kg на каждой боковой полке, on2 на длинной полке модуля 2, rib - учитывать царгу под ней.
   Царга проекта - деталь с кодом cf, false дает расчет без нее.
   Результат на полку: now прогиб сразу, late со временем, lim предел, max вес до предела, at форма прогиба.
   Штанга закреплена на боковинах и полку не нагружает */
export function shelves(b, load) {
  const front = b.parts.find(q => q.code === 'cf'),
    inertia = load.rib && front ? (front.box[5] * front.box[4] ** 3) / 12 : 0;
  return b.parts
    .filter(q => q.code === 'sh' || q.code === 'p2')
    .map(q => {
      const big = q.code === 'p2',
        [, , , w, , d] = q.box,
        L = big ? w : d,
        kg = big ? load.on2 : load.kg,
        long = big && longShelf(w, d, inertia),
        unit = big ? Math.max(...[0.25, 0.5, 0.75].map(k => long(w * k, d))) : beam(1, L, w, T),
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
