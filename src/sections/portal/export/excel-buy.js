/* Книга Excel: листы "Смета" и "Прайс Kronas" */
import { Store } from '../../../base/store/index.js';
import { price } from '../tabs/buy.js';
import { jobSums } from '../tabs/jobs.js';
import { MORE } from '../tabs/prices-more.js';
import { state } from '../state.js';
import { day, since } from '../catalog/fix-list.js';
import { current } from '../projects/list.js';
import { SEEN } from '../tabs/prices.js';

/* Работы, которые владелец делает сам: под итогом, в сумму не входят. at - номер первой строки листа */
const ownRows = at =>
  jobSums(price)
    .list.filter(j => j.own)
    .map((j, i) => [
      'Делаю сам, в итог не входит',
      j.name,
      j.q,
      j.u,
      j.p || null,
      { t: 'n', f: `C${at + i}*E${at + i}`, v: j.sum },
    ]);

/* Источник цены, по которой посчитана сумма строки */
const origin = x =>
  Store.num('price-' + x.id, null) !== null
    ? 'своя цена'
    : !x.from
      ? 'нет цены'
      : x.from.file
        ? 'файл прайса'
        : x.from.fixed
          ? 'цена проекта'
          : x.from.catalog
            ? 'каталог цен'
            : 'прайс Kronas';

/* Дата цен под сметой */
const dates = () => {
  const { closed } = current();
  return [[], ['', since()], ...(closed ? [['', `Проект закрыт ${day(closed)}, цены не меняются.`]] : [])];
};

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
        'Источник цены',
        'Цена без своей правки, грн',
        'Пояснение',
        'Страница',
      ],
      ...state.BUY.map((x, i) => [
        x.g,
        x.n,
        x.q,
        x.u,
        price(x) || null,
        { t: 'n', f: `C${i + 2}*E${i + 2}`, v: x.q * price(x) },
        Store.has('buy-' + x.id) ? 'да' : '',
        origin(x),
        ...(x.from ? [x.from.p, x.from.as || '', x.from.url || ''] : []),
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
      ...ownRows(state.BUY.length + 3),
      ...dates(),
    ],
    [30, 62, 9, 8, 12, 14, 10, 16, 26, 50, 60],
  );
  ad(
    'Прайс Kronas',
    [
      ['Раздел', 'Позиция', `Цена на ${SEEN}, грн`, 'Ед.', 'Пояснение', 'Страница'],
      ...MORE.map(x => [x.group, x.name, x.p, x.unit, x.note, x.url]),
    ],
    [26, 56, 24, 10, 50, 60],
  );
}
