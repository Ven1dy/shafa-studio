/* Листы книги заказа: титул, детали, присадка, вырезы, раскрой */
import { WC } from '../calc/index.js';
import { edge, title } from './order-title.js';

const parts = (o, { art }) => [
  [
    '№',
    'Деталь',
    'Исполнение',
    'Плита',
    'Артикул Kronas',
    'Толщина, мм',
    'Длина готовая, мм',
    'Ширина готовая, мм',
    'Кол-во',
    'Вращать на листе',
    ...o.lines[0].edges.map(e => 'Кромка ' + e.side),
    'Отверстий в детали',
    'Вырезов в детали',
    'Файл DXF',
    'Длина пильная, мм (справочно)',
    'Ширина пильная, мм (справочно)',
  ],
  ...o.lines.map(l => [
    l.key,
    l.name,
    l.tag,
    WC.MAT[l.mat].name,
    art('mat-' + l.mat).no,
    l.th,
    l.L,
    l.W,
    l.qty,
    l.grain ? 'нет, волокна по длине' : 'можно',
    ...l.edges.map(e => edge(e.k)),
    l.holes.length,
    l.cuts.length,
    l.files.join(', '),
    l.cL,
    l.cW,
  ]),
];

const drill = o => [
  ['№', 'Деталь', 'Исполнение', 'Кол-во деталей', 'Где', 'X, мм', 'Y, мм', 'Диаметр, мм', 'Глубина, мм', 'Назначение'],
  ...o.lines.flatMap(l =>
    l.holes.map(h => [l.key, l.name, l.tag, l.qty, h.face, h.x, h.y, h.d, h.t, WC.KIND[h.kind].n]),
  ),
];

const notch = o => [
  [
    '№',
    'Деталь',
    'Исполнение',
    'Кол-во деталей',
    'От какого края',
    'X начало, мм',
    'X конец, мм',
    'Вглубь детали, мм',
    'Кромка в вырезе',
  ],
  ...o.lines.flatMap(l =>
    l.cuts.map(c => [l.key, l.name, l.tag, l.qty, c.side, c.x, WC.r1(c.x + c.len), c.deep, 'нет']),
  ),
];

/* Ноль листа слева внизу, как в файлах DXF */
const nest = o => [
  [
    'Плита',
    'Лист',
    '№ без буквы',
    'Деталь',
    'X, мм',
    'Y, мм',
    'По длине листа, мм (пильный)',
    'По ширине листа, мм (пильный)',
  ],
  ...WC.MK.flatMap(k =>
    o.sheets[k].flatMap((s, i) =>
      s.put.map(a => [
        WC.MAT[k].short,
        s.piece ? WC.sheetNo(s, i) : i + 1,
        a.n,
        o.b.rows.find(r => r.n === a.n).name,
        WC.r1(a.x),
        WC.r1(WC.size(s, k).W - a.y - a.h),
        WC.r1(a.w),
        WC.r1(a.h),
      ]),
    ),
  ),
];

/* Листы книги: [название, строки, ширина колонок] */
export function orderSheets(o, info) {
  return [
    ['Титул', title(o, info), [22, 58, 22, 16, 16, 18, 26, 22]],
    ['Детали', parts(o, info), [6, 38, 18, 50, 15, 12, 18, 19, 8, 22, 13, 13, 13, 13, 19, 17, 34, 28, 29]],
    ...(o.drilled ? [['Присадка', drill(o), [6, 38, 18, 15, 13, 9, 9, 13, 13, 24]]] : []),
    ...(o.notches ? [['Вырезы', notch(o), [6, 38, 18, 15, 15, 13, 13, 18, 16]]] : []),
    ['Раскрой, справка', nest(o), [16, 6, 12, 38, 9, 9, 28, 29]],
  ];
}
