/* Разбор прайса и сопоставление со сметой. Все прайсы в файле составлены для теста, это не прайс Kronas */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { MADE_CSV, MADE_BOOK, MADE_WANT, win } from './price-made.js';
import { Price } from '../src/core/price/index.js';

/* SheetJS из vendor подключается как обычный скрипт: проект использует модули, а файл - нет */
const box = { exports: {} };
new Function('module', 'exports', fs.readFileSync(new URL('../vendor/xlsx.full.min.js', import.meta.url), 'utf8'))(
  box,
  box.exports,
);
const XLSX = box.exports,
  utf = s => new TextEncoder().encode(s).buffer,
  load = bytes => {
    const tabs = Price.sheets(bytes, XLSX),
      maps = tabs.map(s => Price.detect(s.rows));
    return { tabs, maps, list: tabs.flatMap((s, i) => Price.items(s, maps[i])) };
  },
  wants = MADE_WANT.map(Price.want),
  match = (list, id) =>
    Price.best(
      wants.find(w => w.id === id),
      list,
    );

/* CSV: одинаковый результат для трех разделителей и трех кодировок */
const forms = [
  utf(MADE_CSV),
  utf('\ufeff' + MADE_CSV),
  win(MADE_CSV),
  utf(MADE_CSV.replace(/;/g, '\t')),
  utf(MADE_CSV.replace(/[^;\n]+/g, c => (c.includes(',') ? `"${c}"` : c)).replace(/;/g, ',')),
];
const keys = forms.map(b => JSON.stringify(load(b).list.map(x => [x.art, x.name, x.p, x.unit])));
keys.forEach((k, i) => assert.equal(k, keys[0], `CSV, вариант ${i + 1}`));
assert.equal(Price.sheets(utf('sep=;\n"а ""б""";"две\nстроки"'), null)[0].rows[0].join('|'), 'а "б"|две\nстроки');

{
  const { maps, list } = load(forms[0]),
    m = id => match(list, id);
  assert.equal(maps[0].titles[maps[0].cols.price], 'Ціна роздріб, грн', 'розничная цена, а не оптовая');
  assert.equal(maps[0].prices.length, 2);
  const f = m('mat-F');
  assert.deepEqual([f.by, f.p, f.sure, f.item.art], ['артикул', 1234.56, true, '137867']);
  /* тот же декор 16 мм дешевле и стоит выше: берется 18 мм */
  assert.deepEqual([m('mat-D').p, m('mat-D').sure, m('mat-D').by], [3900, true, 'название']);
  /* цена за м2 пересчитывается на лист и требует подтверждения */
  assert.deepEqual([m('mat-B').p, m('mat-B').sure], [2013, false]);
  assert.match(m('mat-B').ask.join(), /за м2/);
  /* только другой размер листа */
  assert.equal(m('mat-H').sure, false);
  assert.match(m('mat-H').ask.join(), /лист 2440 x 1220/);
  /* кромка: сечение 0,8 есть, 2 мм нет */
  assert.equal(m('edge-P2'), null, 'кромка 0,8 мм вместо 2 мм не подходит');
  assert.deepEqual([m('edge-K2').p, m('edge-K2').sure], [19.5, true]);
  /* упаковка пересчитывается на штуку, размер 7x70 не подходит */
  assert.deepEqual([m('hw-6').p, m('hw-6').sure], [0.9, false]);
  assert.equal(m('hw-9'), null, 'цена по запросу');
  assert.equal(m('hw-8').p, null, 'цена в долларах не переводится');
}

{
  const wb = XLSX.utils.book_new();
  for (const [name, rows] of MADE_BOOK) XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(rows), name);
  for (const bookType of ['xlsx', 'biff8']) {
    const { tabs, maps, list } = load(XLSX.write(wb, { type: 'array', bookType })),
      m = id => match(list, id);
    assert.equal(tabs.length, 4);
    assert.deepEqual(
      [maps[0].start, maps[0].titles[maps[0].cols.price]],
      [4, 'Цена, грн Розница'],
      'шапка из двух строк',
    );
    assert.equal(maps[3].cols.price, -1, 'лист без шапки');
    /* вид, производитель и толщина берутся из строки раздела */
    assert.deepEqual([m('mat-D').p, m('mat-D').sure], [3861.5, true]);
    /* артикул совпал, но толщина другая: не отмечать */
    assert.deepEqual([m('mat-F').by, m('mat-F').sure], ['артикул', false]);
    assert.match(m('mat-F').no.join(), /толщина 16 мм вместо 18/);
    /* две строки с разной ценой */
    assert.equal(m('hw-9').sure, false);
    assert.match(m('hw-9').ask.join(), /с другой ценой: 1/);
    assert.deepEqual([m('hw-1').p, m('hw-1').by, m('hw-1').sure], [146.2, 'артикул', true]);
    assert.equal(m('hw-6'), null, 'заглушка для конфирмата - другой товар');
    /* аналог из прежней цены предлагается, но не отмечен */
    assert.deepEqual(
      [m('edge-A2').p, m('edge-A2').sure, m('edge-A2').ask[0]],
      [24.1, false, 'аналог MAAG 244 антрацит 22x2, PVC'],
    );
    assert.deepEqual([m('job-cut').p, m('job-cut').sure], [21, false]);
    assert.deepEqual(Price.byArticle(list), { 137944: 3861.5, 200001: 2420, 200003: 24.1, 200004: 8.8 });
    /* единица плит указана пользователем: добавилась плита без единицы */
    const boards = Price.items(tabs[0], { ...maps[0], board: 'м2' });
    assert.equal(Price.byArticle(boards)[200002], 14490);
    assert.equal(Price.find('К537 ДУБ', list).length, 1, 'поиск с кириллической К');
    /* пользователь сам указал колонки листа без шапки */
    const own = { ...maps[3], cols: { ...maps[3].cols, art: 0, name: 1, price: 2 } };
    assert.deepEqual(
      Price.items(tabs[3], own).map(x => [x.art, x.p]),
      [
        ['55', 12.5],
        ['56', 13],
      ],
    );
  }
}

/* Не таблица */
assert.equal(Price.sort(utf('%PDF-1.4')), null);
assert.equal(Price.sort(new ArrayBuffer(0)), null);
console.log('верно  прайс из файла (составленные примеры)');
