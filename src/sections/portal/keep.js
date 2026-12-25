/* Раскрой с кэшем. Если лист распилен по прежней раскладке, она сохраняется: отметка связана с координатами деталей */
import { MK } from '../../core/calc/constants.js';
import { WC } from '../../core/calc/index.js';
import { kS } from './marks.js';
import { state } from './state.js';
import { Store } from '../../base/store/index.js';

const TRIES = 260;
const NC = {};

/* Раскладки материала k: now по новому правилу, first по прежнему.
   board: лист другого декора { L, W, grain }, по умолчанию лист из MAT. b - расчет, по умолчанию открытый на экране */
function layouts(k, board, b = state.b) {
  const { L, W, grain } = board || WC.MAT[k],
    key = k + JSON.stringify([L, W, grain, ...b.rows.filter(r => r.mat === k).map(r => [r.n, r.cL, r.cW, r.qty])]);
  return NC[key] || (NC[key] = { now: WC.nest(b.rows, k, TRIES, board) });
}

/* Раскрой другого варианта проекта, отметки листов к нему не относятся */
export const nestOf = (b, k) => layouts(k, undefined, b).now;

const marked = k => Object.keys(Store.all()).filter(x => new RegExp(`^cut-${k}\\d+-`).test(x) && Store.has(x));
const keysOf = (k, sheets) => sheets.map((s, i) => kS({ k, i, s }));

/* Отметки относятся к плите проекта, раскрой для сравнения плит (board) от них не зависит */
export function nest(k, board) {
  const c = layouts(k, board),
    have = marked(k),
    hits = l => keysOf(k, l).filter(x => have.includes(x)).length;
  if (board || !have.length) return c.now;
  c.first = c.first || WC.nestFirst(state.b.rows, k, TRIES);
  return hits(c.first) > hits(c.now) ? c.first : c.now;
}

/* Материал показан по прежней раскладке */
export const isFirst = k => state.sheets[k] === layouts(k).first;

/* Пришли отметки, и для одного из материалов нужна прежняя раскладка. Обратно страница сама не переключается */
export const recut = () => MK.some(k => !isFirst(k) && nest(k) !== layouts(k).now);

/* Отметки листов, которых нет в показанной раскладке: остались от других размеров или другой плиты */
export const stale = () =>
  MK.flatMap(k => {
    const own = keysOf(k, state.sheets[k]);
    return marked(k)
      .filter(x => !own.includes(x))
      .map(key => ({ k, key, i: +/\d+/.exec(key)[0] - 1 }));
  });
