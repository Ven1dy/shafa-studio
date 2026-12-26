/* Лист раскроя: покупной или свой обрезок. Размер, название, число покупных листов */
import { MAT } from './constants.js';
import { pl } from '../../base/lib/format.js';

/* Размер { L, W }: у обрезка свой, у покупного листа - плиты k */
export const size = (s, k) => s?.piece || MAT[k];

/* Покупные листы стоят в списке первыми, поэтому номер листа равен i + 1. У обрезков свои номера */
export const sheetNo = (s, i) => (s?.piece ? `обрезок ${s.piece.no}` : `лист ${i + 1}`);
export const sheetName = ({ k, i, s }) => `${MAT[k].short}, ${sheetNo(s, i)}`;

export const bought = sheets => sheets.filter(s => !s.piece);
export const ownOnes = sheets => sheets.filter(s => s.piece);

/* "2 листа", при использованных обрезках "2 листа и 1 обрезок" */
export const countText = (n, own) =>
  pl(n, 'лист', 'листа', 'листов') + (own ? ' и ' + pl(own, 'обрезок', 'обрезка', 'обрезков') : '');

/* Число резов на обрезку края: 4 или 0 у обрезка с чистой кромкой */
export const trims = s => s.cuts.filter(c => c.trim).length;

/* Строки деталировки и листы без обрезков: что вырезается из покупных листов */
export function boughtOnly(rows, sheets) {
  const own = Object.values(sheets).flatMap(ownOnes);
  if (!own.length) return { rows, sheets };
  const taken = {};
  for (const q of own.flatMap(s => s.put)) taken[q.n] = (taken[q.n] || 0) + 1;
  return {
    rows: rows.map(r => ({ ...r, qty: r.qty - (taken[r.n] || 0) })).filter(r => r.qty),
    sheets: Object.fromEntries(Object.entries(sheets).map(([k, l]) => [k, bought(l)])),
  };
}
