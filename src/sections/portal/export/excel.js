/* Книга Excel */
import { WC } from '../../../core/calc/index.js';
import { $ } from '../../../base/lib/dom.js';
import { SH } from '../base.js';
import { price } from '../tabs/buy.js';
import { say, save } from './save.js';
import { table, lib } from './table.js';
import { where, xy } from '../tabs/holes.js';
import { DEC, ASK } from '../tabs/spec-data.js';
import { state } from '../state.js';
import { Store } from '../../../base/store/index.js';

export function book() {
  const wb = XLSX.utils.book_new(),
    ad = (n, a, w) => {
      const s = XLSX.utils.aoa_to_sheet(a);
      s['!cols'] = w.map(x => ({ wch: x }));
      XLSX.utils.book_append_sheet(wb, s, n);
    },
    L = SH(),
    nm = q => `${WC.MAT[q.k].short}, лист ${q.i + 1}`;
  ad('Детали', table(), [4, 46, 38, 14, 14, 8, 30, 30, 30, 30, 14, 14, 22, 60]);
  ad(
    'Отверстия',
    [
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
    ],
    [7, 38, 18, 9, 26, 9, 10, 30, 9, 9],
  );
  ad(
    'Раскрой',
    [
      ['Лист', '№', 'Деталь', 'X', 'Y', 'По длине листа', 'По ширине листа'],
      ...L.flatMap(q =>
        q.s.put.map(a => [nm(q), a.n, state.b.rows[a.n - 1].name, WC.r1(a.x), WC.r1(a.y), WC.r1(a.w), WC.r1(a.h)]),
      ),
    ],
    [22, 5, 38, 9, 9, 16, 16],
  );
  ad(
    'Порядок резов',
    [
      ['Лист', 'Рез', 'Направление', 'Начало X', 'Начало Y', 'Длина'],
      ...L.flatMap(q =>
        q.s.cuts.map((c, i) => [
          nm(q),
          i + 1,
          (c.v ? 'поперек' : 'вдоль') + (c.trim ? ', обрезка края' : ''),
          WC.r1(c.x),
          WC.r1(c.y),
          WC.r1(c.len),
        ]),
      ),
    ],
    [22, 6, 26, 10, 10, 10],
  );
  ad(
    'Материалы',
    [
      ['Материал', 'Листов', 'Детали, м2', 'Резов', 'Длина резов, м', 'Вес, кг'],
      ...state.T.cuts.map(c => [WC.MAT[c.k].name, c.sheets, WC.r1(c.area), c.cuts, WC.r1(c.len), Math.round(c.kg)]),
      [],
      ['Кромка', 'На детали, м', 'С запасом 10 %, м'],
      ...state.T.edges.map(e => [e.name, e.m, e.buy]),
      [],
      ['Отверстия', 'Диаметр', 'Глубина', 'Кол-во'],
      ...state.T.holes.map(h => [h.n, h.d, h.t || 'насквозь', h.qty]),
    ],
    [58, 14, 18, 10, 16, 10],
  );
  ad(
    'Смета',
    [
      ['Раздел', 'Позиция', 'Кол-во', 'Ед.', 'Цена, грн', 'Сумма, грн', 'Куплено'],
      ...state.BUY.map((x, i) => [
        x.g,
        x.n,
        x.q,
        x.u,
        price(x) || '',
        { t: 'n', f: `C${i + 2}*E${i + 2}`, v: x.q * price(x) },
        Store.has('buy-' + x.id) ? 'да' : '',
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
    [30, 62, 9, 8, 12, 14, 10],
  );
  ad('Фурнитура', [['Позиция', 'Нужно', 'Зачем'], ...state.HARD], [70, 28, 56]);
  ad('Проверить', [['Вопрос', 'Пояснение'], ...DEC(), ...ASK()], [40, 140]);
  return wb;
}

export let xls;

export function initExportExcel() {
  xls = $('xl').onclick = async () => {
    say('Готовлю Excel...');
    try {
      if (!window.XLSX)
        await lib(
          window.claude
            ? 'https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js'
            : 'vendor/xlsx.full.min.js',
        );
    } catch (e) {
      say('Не загрузилась библиотека Excel. Скачайте CSV.');
      return;
    }
    await save('garderob-detalizaciya.xlsx', new Blob([XLSX.write(book(), { type: 'array', bookType: 'xlsx' })]));
  };
}
