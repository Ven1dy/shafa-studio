/* Загрузка прайса: что искать в файле для товара каталога */
import { WC } from '../../../core/calc/index.js';
import { Price } from '../../../core/price/index.js';
import { DECORS } from '../tabs/decor-list.js';
import { priceOf } from '../tabs/prices.js';
import { keyOfPlate, keyOfRow } from './goods.js';
import { catalogPrice } from './rates.js';

/* Название для поиска. Артикул строки "аналог MAAG 244 антрацит 22x2: ..." относится к аналогу, поэтому и размеры
   сравниваются с аналогом. Первое слово названия фурнитуры сохраняется: по нему определяется вид товара.
   У работы к названию добавляется пояснение прайса в коде: "прямая, ПУР-клей" */
function title({ group, name }, x) {
  if (group === 'Работы') return [name, x?.as].filter(Boolean).join(', ');
  const [, analog] = /^аналог ([^:]+?)(?::|, артикул|$)/.exec((x?.art && x.as) || '') || [];
  if (!analog) return name.split('; ')[0];
  return group === 'Кромка' ? analog : `${name.split(' ')[0]} ${analog}`;
}

const plates = () => [
  ...Object.keys(WC.HOME).map(k => [keyOfRow('mat-' + k), WC.HOME[k]]),
  ...DECORS.filter(d => !d.home).map(d => [keyOfPlate(d), d]),
];

/* Строки исходных материалов: ключ товара -> id строки сметы, по нему priceOf находит позицию прайса в коде */
const rows = () =>
  [...Object.keys(WC.HOME).map(k => 'mat-' + k), ...Object.keys(WC.HOME_EDGE).map(e => 'edge-' + e)].map(id => [
    keyOfRow(id),
    id,
  ]);

/* Возвращает функцию: товар -> позиция для Price.best. Общий товар нескольких строк сметы ищется по первому названию */
export function wants() {
  const size = new Map(plates()),
    home = new Map(rows());
  return g => {
    const sheet = size.get(g.key);
    return Price.want({
      /* по началу id Price.want узнает кромку, ключ с артикулом вида не содержит */
      id: g.group === 'Кромка' ? 'edge-' + g.key : g.key,
      name: title(g, priceOf(home.get(g.key) || g.key, g.name)),
      size: sheet ? `${sheet.L} x ${sheet.W} мм` : '',
      unit: g.unit,
      art: g.art,
      old: catalogPrice(g.key),
    });
  };
}
