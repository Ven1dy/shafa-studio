/* Книга Excel */
import { WC } from '../../../core/calc/index.js';
import { $ } from '../../../base/lib/dom.js';
import { SH } from '../base.js';
import { fileName, ownName } from './file-name.js';
import { say, save } from './save.js';
import { table, loadExcel } from './table.js';
import { where, xy } from '../tabs/holes.js';
import { DEC, ASK } from '../tabs/spec-data.js';
import { state } from '../state.js';
import { buySheets } from './excel-buy.js';

const sheetName = q => WC.sheetName(q) + (q.s.piece ? ` (${q.s.piece.L} x ${q.s.piece.W})` : '');

// строки листа "Отверстия": одна строка на отверстие каждого исполнения
const holeRows = () => [
  ['Карта', 'Деталь', 'Исполнение', 'Деталей', 'Отверстие', 'Диаметр', 'Глубина', 'Где', 'X', 'Y'],
  ...state.b.variants.flatMap(v =>
    v.holes.map(h => [
      v.key,
      v.name,
      v.tag,
      v.qty,
      WC.KIND[h.kind].n,
      h.d,
      h.thru ? 'насквозь' : h.t,
      where(v, h),
      ...xy(v, h),
    ]),
  ),
];

// строки листа "Раскрой": место каждой детали на листе, мм
const layoutRows = sheets => [
  ['Лист', '№', 'Деталь', 'X', 'Y', 'По длине листа', 'По ширине листа'],
  ...sheets.flatMap(q =>
    q.s.put.map(a => [sheetName(q), a.n, state.b.rows[a.n - 1].name, WC.r1(a.x), WC.r1(a.y), WC.r1(a.w), WC.r1(a.h)]),
  ),
];

// строки листа "Порядок резов": резы каждого листа по порядку, мм
const cutRows = sheets => [
  ['Лист', 'Рез', 'Направление', 'Начало X', 'Начало Y', 'Длина'],
  ...sheets.flatMap(q =>
    q.s.cuts.map((c, i) => [
      sheetName(q),
      i + 1,
      (c.v ? 'поперек' : 'вдоль') + (c.trim ? ', обрезка края' : ''),
      WC.r1(c.x),
      WC.r1(c.y),
      WC.r1(c.len),
    ]),
  ),
];

// строки листа "Материалы": три таблицы подряд через пустую строку
const materialRows = () => [
  ['Материал', 'Листов', 'Детали, м2', 'Резов', 'Длина резов, м', 'Вес, кг'],
  ...state.T.cuts.map(c => [WC.MAT[c.k].name, c.sheets, WC.r1(c.area), c.cuts, WC.r1(c.len), Math.round(c.kg)]),
  ...state.T.cuts.filter(c => c.own).map(c => [`Свои обрезки: ${WC.MAT[c.k].short}`, c.own]),
  [],
  ['Кромка', 'На детали, м', 'С запасом 10 %, м'],
  ...state.T.edges.map(e => [e.name, e.m, e.buy]),
  [],
  ['Отверстия', 'Диаметр', 'Глубина', 'Кол-во'],
  ...state.T.holes.map(h => [h.n, h.d, h.t || 'насквозь', h.qty]),
];

// строки листа "Проект": к какому проекту относится книга
const projectRows = name => [
  ['Проект', name],
  ['Ниша, мм', state.b.p.niche],
  ['Верх фальшпанели, мм', state.b.p.H],
  ['Дата файла', new Date().toLocaleDateString('ru-RU')],
];

export function book() {
  const wb = XLSX.utils.book_new(),
    ad = (n, a, w) => {
      const s = XLSX.utils.aoa_to_sheet(a);
      s['!cols'] = w.map(x => ({ wch: x }));
      XLSX.utils.book_append_sheet(wb, s, n);
    },
    L = SH(),
    name = ownName();
  if (name) ad('Проект', projectRows(name), [24, 62]);
  ad('Детали', table(), [4, 46, 38, 14, 14, 8, 30, 30, 30, 30, 14, 14, 22, 60]);
  ad('Отверстия', holeRows(), [7, 38, 18, 9, 26, 9, 10, 30, 9, 9]);
  ad('Раскрой', layoutRows(L), [22, 5, 38, 9, 9, 16, 16]);
  ad('Порядок резов', cutRows(L), [22, 6, 26, 10, 10, 10]);
  ad('Материалы', materialRows(), [58, 14, 18, 10, 16, 10]);
  buySheets(ad);
  ad('Фурнитура', [['Позиция', 'Нужно', 'Зачем'], ...state.HARD.map(h => h.slice(0, 3))], [70, 28, 56]);
  ad('Проверить', [['Вопрос', 'Пояснение'], ...DEC(), ...ASK()], [40, 140]);
  return wb;
}

export let xls;

export function initExportExcel() {
  xls = $('xl').onclick = async () => {
    say('Готовлю Excel...');
    try {
      await loadExcel();
    } catch (e) {
      say('Не загрузилась библиотека Excel. Скачайте CSV.');
      return;
    }
    await save(
      fileName('garderob-detalizaciya.xlsx'),
      new Blob([XLSX.write(book(), { type: 'array', bookType: 'xlsx' })]),
    );
  };
}
