/* Изменение списка обрезков: предупреждение, если по показанному раскрою уже пилят, запись и пересчет */
import { MK } from '../../../core/calc/constants.js';
import { WC } from '../../../core/calc/index.js';
import { SH } from '../base.js';
import { nest } from '../keep.js';
import { kS } from '../marks.js';
import { fromStore } from '../sizes.js';
import { saveOwn } from './list.js';
import { Store } from '../../../base/store/index.js';

const begun = key => Store.has(key) || Store.num('saw-' + key.slice(4), 0) > 0;

/* Распиленные и начатые листы, которых не будет в раскрое с новым списком */
export function lost(list) {
  const next = new Set(
    MK.flatMap(k =>
      nest(k, undefined, WC.OWN.pieces(list, k, WC.MAT[k].decor?.id || '')).map((s, i) => kS({ k, i, s })),
    ),
  );
  return SH().filter(q => begun(kS(q)) && !next.has(kS(q)));
}

export function apply(list) {
  saveOwn(list);
  fromStore();
}
