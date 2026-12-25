/* Книга Excel: листы "Смета" и "Прайс Kronas" */
import { Store } from '../../../base/store/index.js';
import { price } from '../tabs/buy.js';
import { MORE } from '../tabs/prices.js';
import { state } from '../state.js';

/* ad(название, строки, ширина колонок) добавляет лист в книгу */
export function buySheets(ad) {
  ad(
    'Смета',
    [
      [
        'Раздел',
        'Позиция',
        'Кол-во',
        'Ед.',
        'Цена, грн',
        'Сумма, грн',
        'Куплено',
        'Цена Kronas, грн',
        'Пояснение',
        'Страница',
      ],
      ...state.BUY.map((x, i) => [
        x.g,
        x.n,
        x.q,
        x.u,
        price(x) || '',
        { t: 'n', f: `C${i + 2}*E${i + 2}`, v: x.q * price(x) },
        Store.has('buy-' + x.id) ? 'да' : '',
        ...(x.from ? [x.from.p, x.from.as, x.from.url] : []),
      ]),
      [
        '',
        'Итого',
        '',
        '',
        '',
        { t: 'n', f: `SUM(F2:F${state.BUY.length + 1})`, v: state.BUY.reduce((a, x) => a + x.q * price(x), 0) },
        '',
      ],
    ],
    [30, 62, 9, 8, 12, 14, 10, 16, 50, 60],
  );
  ad(
    'Прайс Kronas',
    [
      ['Раздел', 'Позиция', 'Цена, грн', 'Ед.', 'Пояснение', 'Страница'],
      ...MORE.map(x => [x.group, x.name, x.p, x.unit, x.note, x.url]),
    ],
    [26, 56, 12, 10, 50, 60],
  );
}
