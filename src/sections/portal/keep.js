/* Раскрой с кэшем. Если лист распилен по прежней раскладке, она сохраняется: отметка связана с координатами деталей */
import { MK } from '../../core/calc/constants.js';
import { WC } from '../../core/calc/index.js';
import { kS } from './marks.js';
import { piecesOf } from './offcut/list.js';
import { state } from './state.js';
import { Store } from '../../base/store/index.js';

const TRIES = 260;
const NC = {};

/* Раскладки материала k: now по новому правилу, first по прежнему.
   board: лист другого декора { L, W, grain, id }, по умолчанию лист из MAT. b - расчет, по умолчанию открытый на экране.
   own: свои обрезки, по умолчанию из списка для этого декора. С ними base - раскладки без обрезков */
function layouts(k, board, b = state.b, own = piecesOf(k, board ? board.id : WC.MAT[k].decor?.id)) {
  const { L, W, grain } = board || WC.MAT[k],
    key = k + JSON.stringify([L, W, grain, ...b.rows.filter(r => r.mat === k).map(r => [r.n, r.cL, r.cW, r.qty])]);
  const base = (NC[key] ||= { now: WC.nest(b.rows, k, TRIES, board) });
  if (!own.length) return base;
  return (NC[key + JSON.stringify(own)] ||= { now: WC.OWN.nest(b.rows, k, TRIES, board, own, base.now), base });
}

/* Раскрой другого варианта проекта, отметки листов к нему не относятся */
export const nestOf = (b, k) => layouts(k, undefined, b).now;

const marked = k => Object.keys(Store.all()).filter(x => new RegExp(`^cut-${k}\\d+-`).test(x) && Store.has(x));
const keysOf = (k, sheets) => sheets.map((s, i) => kS({ k, i, s }));

/* Раскрой проекта без своих обрезков */
export const plain = k => (layouts(k).base || layouts(k)).now;

/* Отметки относятся к плите проекта, раскрой для сравнения плит (board) от них не зависит.
   own - список обрезков, который еще не сохранен */
export function nest(k, board, own) {
  const c = layouts(k, board, state.b, own),
    old = c.base || c, // прежнее правило обрезков не знает
    have = marked(k),
    hits = l => keysOf(k, l).filter(x => have.includes(x)).length;
  if (board || !have.length) return c.now;
  old.first = old.first || WC.nestFirst(state.b.rows, k, TRIES);
  return hits(old.first) > hits(c.now) ? old.first : c.now;
}

/* Материал показан по прежней раскладке */
export const isFirst = k => state.sheets[k] === (layouts(k).base || layouts(k)).first;

/* Пришли отметки, и для одного из материалов нужна прежняя раскладка, или изменились свои обрезки.
   С прежней раскладки страница сама не переключается */
export const recut = () => MK.some(k => !isFirst(k) && nest(k) !== state.sheets[k]);

const nameOf = key => {
  const own = /-p(\d+)x(\d+)/.exec(key);
  return own ? `обрезок ${own[1]} x ${own[2]} мм` : `лист ${/\d+/.exec(key)[0]}`;
};

/* Отметки листов, которых нет в показанной раскладке: остались от других размеров или другой плиты */
export const stale = () =>
  MK.flatMap(k => {
    const own = keysOf(k, state.sheets[k]);
    return marked(k)
      .filter(x => !own.includes(x))
      .map(key => ({ k, key, name: nameOf(key) }));
  });
