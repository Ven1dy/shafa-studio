/* Прайс из файла: числа, единицы, похожие товары, прежние записи проекта. Строки прайса составлены для теста */
import assert from 'node:assert/strict';
import { MADE_TRAPS, MADE_WANT } from './price-made.js';
import { Price } from '../src/core/price/index.js';
import { money, unitOf } from '../src/core/price/unit.js';

/* Числа и единицы */
for (const [text, p, unit = null, cur = null] of [
  ['1 234,56 грн', 1234.56],
  ['1\u00a0234.5', 1234.5],
  ['1.234,56', 1234.56],
  ['1 234 567,125', 1234567.125],
  ['1,234.56', 1234.56],
  ['400 грн/м2', 400, 'м2'],
  ['19,5 грн за м.п.', 19.5, 'м'],
  ['12 USD', 12, null, 'USD'],
])
  assert.deepEqual(money(text), { p, unit, cur }, text);
for (const text of [
  '',
  '-',
  '1,234,56',
  '0',
  'від 100',
  '10 %',
  '18 мм',
  '100-200',
  'за запитом',
  '12.12.2026',
  '137867 1234',
])
  assert.equal(money(text), null, text);
for (const [text, u] of Object.entries({
  'м.п.': 'м',
  'кв.м': 'м2',
  'м²': 'м2',
  'к-т': 'компл',
  'шт.': 'шт',
  уп: 'упак',
  рулон: 'рул',
}))
  assert.equal(unitOf(text), u, text);

/* Одна строка прайса против одной позиции: true - отметить, false - показать без отметки, null - не показывать */
for (const [id, name, unit, price, mark] of MADE_TRAPS) {
  const rows = [
      ['Назва', 'Од.', 'Ціна'],
      [name, unit, price],
    ],
    want = Price.want(MADE_WANT.find(w => w.id === id)),
    found = Price.best(want, Price.items({ name: '', rows }, Price.detect(rows)));
  assert.equal(found?.sure ?? null, mark, `${id}: ${name}, ${unit}`);
}

/* Записи прежнего формата: цены файла, загруженного в проект до появления каталога, читаются и удаляются */
globalThis.window = {};
const { Store } = await import('../src/base/store/index.js');
const { dropPrices, filePrice, fileSource, loaded } = await import('../src/sections/portal/tabs/price-file.js');
const prices = (...ids) => ids.map(id => Store.num('price-' + id, null));
const clear = (...ids) => ids.forEach(id => Store.set('price-' + id, null));
const keep = (data, arts) => {
  Store.set('pfile', JSON.stringify(data));
  if (arts) Store.set('pfile-arts', JSON.stringify(arts));
};
const FILES = [
  ['a.csv', '25.12.2026'],
  ['b.csv', '26.12.2026'],
];
assert.deepEqual([filePrice('137867'), loaded()], [null, null]);
keep(
  {
    files: FILES,
    lines: { 'Плита F': { p: 1600, f: 1, t: 'Плита F' }, Петля: { p: 150, f: 0, t: 'Петля Blum' } },
    own: { 'mat-F': 2000 },
  },
  { 137867: 1600, 5: 10 },
);
Store.set('price-mat-B', 2100);
assert.deepEqual([filePrice('137867'), filePrice(137867), filePrice('0005'), filePrice('1')], [1600, 1600, 10, null]);
assert.deepEqual(fileSource('Плита F'), { p: 1600, file: 'b.csv', as: 'из файла b.csv, 26.12.2026: Плита F' });
assert.equal(fileSource('Петля').file, 'a.csv');
assert.equal(fileSource('Другая позиция'), null);
assert.deepEqual(loaded(), { files: FILES, count: 2 });

/* Цены файла относятся только к своему проекту */
Store.open('p1');
assert.deepEqual([loaded(), fileSource('Плита F'), filePrice('137867')], [null, null, null], 'другой проект');
Store.open(Store.first);
dropPrices([{ id: 'mat-F', n: 'Плита F' }]);
assert.deepEqual([...prices('mat-F', 'mat-B'), filePrice('137867'), loaded()], [2000, 2100, null, null]);
clear('mat-F', 'mat-B');

/* Поврежденная запись и другие типы значений из копии данных не дают исключения */
for (const bad of [
  '{"files":',
  '{"files":5}',
  '{"files":[5,null],"lines":{"Петля":null,"Плита F":{"p":-1,"f":1}},"own":{"hw-1":"5"}}',
  '5',
  '[]',
]) {
  Store.set('pfile', bad);
  Store.set('pfile-arts', bad);
  assert.doesNotThrow(() => loaded(), bad);
  assert.deepEqual([fileSource('Плита F'), fileSource('Петля'), filePrice('5')], [null, null, null], bad);
  assert.doesNotThrow(() => dropPrices([{ id: 'hw-1', n: 'Петля' }]), bad);
  assert.deepEqual([...prices('hw-1'), loaded()], [null, null], bad);
}

/* Возвращается цена и той позиции, которой нет в смете, в том числе 0 (очищенное поле). Вписанная позже не меняется */
keep({
  files: FILES,
  lines: { 'Плита K003': { p: 1700, f: 0, t: '' }, Петля: { p: 80, f: 0, t: '' }, Конфирмат: { p: 0.9, f: 0, t: '' } },
  own: { 'mat-F-k003': 1500, 'hw-hinge': 90, 'hw-conf': 0 },
});
Store.set('price-hw-hinge', 95);
dropPrices([{ id: 'hw-hinge', n: 'Петля' }]);
assert.deepEqual(prices('mat-F-k003', 'hw-hinge', 'hw-conf'), [1500, 95, 0]);
clear('mat-F-k003', 'hw-hinge', 'hw-conf');

/* Две строки сметы с одним названием: цена возвращается только той, у которой была */
keep({ files: FILES, lines: { 'Плита W908': { p: 2000, f: 0, t: '' } }, own: { 'mat-F-w908': 2500 } });
dropPrices([
  { id: 'mat-F-w908', n: 'Плита W908' },
  { id: 'mat-B-w908', n: 'Плита W908' },
]);
assert.deepEqual(prices('mat-F-w908', 'mat-B-w908'), [2500, null]);
clear('mat-F-w908');

/* Запись первой версии: цена пользователя лежит числом в строке и возвращается по названию */
keep({ files: [FILES[0]], lines: { Петля: { p: 80, f: 0, t: 'Петля', own: 90 } } });
assert.equal(fileSource('Петля').p, 80);
dropPrices([{ id: 'hw-hinge', n: 'Петля' }]);
assert.deepEqual(prices('hw-hinge'), [90]);
clear('hw-hinge');
console.log('верно  прайс из файла: числа, похожие товары, чтение прежних записей');
