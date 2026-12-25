/* Замена декоров плит: единственное место, где меняются свойства MAT и EDGE */
import { WM } from '../model/index.js';
import { MAT, TRIM } from './constants.js';

/* Кромка в тон плиты: какие виды зависят от декора. Черная K2 от него не зависит */
export const TONED = { F: ['P2'], B: ['A2', 'A0'], D: ['D2', 'D0'] };

const copy = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, { ...v }]));

/* Исходные материалы проекта */
export const HOME = copy(MAT);
export const HOME_EDGE = copy(WM.EDGE);

/* o: { F, B, D } - декоры из каталога вместо исходных, пустое поле возвращает исходный.
   Толщина кромки не меняется, поэтому пильные размеры деталей остаются прежними */
export function swap(o) {
  for (const k in TONED) {
    const d = o[k];
    Object.assign(MAT[k], { decor: undefined }, HOME[k]);
    if (d) Object.assign(MAT[k], { name: d.name, short: d.short, grain: d.grain, L: d.L, W: d.W, decor: d });
    for (const e of TONED[k]) {
      Object.assign(WM.EDGE[e], HOME_EDGE[e]);
      if (!d) continue;
      const t = String(HOME_EDGE[e].t).replace('.', ',');
      WM.EDGE[e].name = `Кромка ${t === '2' ? '23' : '22'}x${t} в тон ${d.short}${e === 'P2' ? ', клей ПУР' : ''}`;
      WM.EDGE[e].s = `${t} в тон`;
    }
  }
  MAT.H.name = o.B ? 'ХДФ 3 мм, антрацит' : HOME.H.name;
}

/* Детали, которые не помещаются на лист m = { L, W, grain } */
export const tooBig = (rows, key, m) => {
  const L = m.L - 2 * TRIM,
    W = m.W - 2 * TRIM,
    fit = (a, b) => a <= L && b <= W;
  return rows.filter(r => r.mat === key && !fit(r.cL, r.cW) && (m.grain || !fit(r.cW, r.cL)));
};
