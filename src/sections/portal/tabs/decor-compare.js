/* Сравнение плиты проекта с заменой: раскрой, цены, разница */
import { WC } from '../../../core/calc/index.js';
import { nest } from '../keep.js';
import { state } from '../state.js';
import { price } from './buy.js';
import { costDiff, variantCost } from './decor-cost.js';
import { decorRow } from './decor-row.js';

/* Один вариант: d - декор, undefined - исходная плита. В раскрое проекта ничего не меняется */
function variant(k, d) {
  const m = d || WC.HOME[k],
    now = WC.MAT[k].decor === d,
    plate = decorRow('mat-' + k, d),
    edges = state.T.edges
      .filter(e => WC.TONED[k].includes(e.k))
      .map(e => ({ m: e.buy, ...decorRow('edge-' + e.k, d) }))
      .map(e => ({ ...e, p: price(e) })),
    job = state.BUY.find(x => x.id === 'job-cut'),
    sheet = price(plate),
    sheets = now ? state.sheets[k] : nest(k, { L: m.L, W: m.W, grain: m.grain, id: d?.id });
  return { m, plate, edges, sheet, ...variantCost({ sheets, sheet, edges, cut: job && price(job) }) };
}

/* Плита проекта и замена. big - детали, которые не помещаются на лист замены */
export function compare(k, d) {
  const m = d || WC.HOME[k],
    big = WC.tooBig(state.b.rows, k, m),
    was = variant(k, WC.MAT[k].decor);
  if (big.length) return { was, big };
  const now = variant(k, d);
  return { was, now, big, diff: costDiff(was, now) };
}
