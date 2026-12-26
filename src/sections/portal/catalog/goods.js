/* Товары каталога: все плиты, кромка, фурнитура и работы, для которых проекту нужна цена */
import { before, goodKey } from '../../../core/catalog/index.js';
import { WC } from '../../../core/calc/index.js';
import { DECORS } from '../tabs/decor-list.js';
import { hardware } from '../tabs/hardware.js';
import { JOB_ROWS } from '../tabs/jobs-calc.js';
import { NO } from '../tabs/decor-solid.js';
import { priceOf } from '../tabs/prices.js';
import { MOVED } from './moved.js';

/* Итоги проекта, в котором есть двери и ящики: по ним hardware() выдает полный список */
const FULL = { j: {}, holes: [], doors: 1, drawers: 1, staples: 0 };
const HARD_UNIT = { rail: 'компл.', 'rail-n': 'компл.', staple: 'упак.', glue: 'туб.' };

const good = (key, group, name, unit, x) => ({
  key,
  group,
  name,
  unit,
  p: x?.p || 0,
  art: x?.art || '',
  url: x?.url || '',
  about: x?.about || (x?.art ? 'артикул ' + x.art : ''),
  note: x?.note || '',
  listed: x?.note !== NO,
});

/* Ключ товара. id - "mat-F", "edge-P2", "hw-hinge", "job-cut", name - название строки сметы */
export const keyOfRow = (id, name = '') => goodKey(id, priceOf(id, name)?.art);
export const keyOfPlate = d => goodKey('dec-' + d.id, d.art);
/* side - thick (2 мм) или thin. Кромка, общая с исходной плитой, хранится под ее ключом.
   У плиты без кромки в тон ключ есть, а товара с ним в каталоге нет */
export const keyOfEdge = (d, side) =>
  d.edge?.like ? keyOfRow(d.edge.like[side]) : goodKey(`dec-${d.id}-${side}`, d.edge?.[side]?.art);

/* Ключи, под которыми цена товара могла быть записана раньше */
export const pastKeys = key => before(key, MOVED);

function build() {
  const list = [
      ...['F', 'B', 'D', 'H'].map(k =>
        good(keyOfRow('mat-' + k), 'Плиты', WC.HOME[k].name, 'лист', priceOf('mat-' + k, '')),
      ),
      ...DECORS.filter(d => !d.home).map(d => good(keyOfPlate(d), 'Плиты', d.name, 'лист', d)),
      ...Object.keys(WC.HOME_EDGE)
        .filter(Boolean)
        .map(e => good(keyOfRow('edge-' + e), 'Кромка', WC.HOME_EDGE[e].name, 'м', priceOf('edge-' + e, ''))),
      ...DECORS.filter(d => d.edge && !d.edge.like).flatMap(d =>
        ['thick', 'thin']
          .filter(s => d.edge[s])
          .map(s => good(keyOfEdge(d, s), 'Кромка', d.edge[s].name, 'м', d.edge[s])),
      ),
      ...hardware(FULL).map(h =>
        good(
          keyOfRow('hw-' + h[3], h[0]),
          'Фурнитура и крепеж',
          h[0],
          HARD_UNIT[h[3]] || 'шт.',
          priceOf('hw-' + h[3], h[0]),
        ),
      ),
      ...JOB_ROWS.map(j => good(keyOfRow(j.id), 'Работы', j.name, j.unit, priceOf(j.id, ''))),
    ],
    seen = new Map();
  for (const g of list) {
    const old = seen.get(g.key);
    if (!old) seen.set(g.key, g);
    else if (old.name !== g.name && !old.name.includes(g.name)) old.name += '; ' + g.name;
  }
  return [...seen.values()];
}

let list = null;
/* [{ key, group, name, unit, p, art, url, about, note, listed }]: p - цена Kronas в коде или 0, about - описание товара,
   note - примечание к цене p, listed - цена p взята из прайса, а не из поиска */
export const goods = () => (list ||= build());
export const goodOf = key => goods().find(g => g.key === key);
