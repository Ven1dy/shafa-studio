/* Прайс из файла: числа, единицы, похожие товары, хранение цен. Строки прайса составлены для теста */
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

/* Хранение: цена пользователя заменяется только явно и возвращается после удаления файла */
globalThis.window = {};
const { Store } = await import('../src/base/store/index.js');
const { dropPrices, filePrice, fileSource, loaded, savePrices } =
  await import('../src/sections/portal/tabs/price-file.js');
const pick = (id, name, p) => ({ id, name, p, text: name });
assert.equal(filePrice('137867'), null);
Store.set('price-mat-F', 2000);
Store.set('price-mat-B', 2100);
savePrices('a.csv', [pick('mat-F', 'Плита F', 1500), pick('hw-1', 'Петля', 150)], { 137867: 1500, 5: 10 });
savePrices('b.csv', [pick('mat-F', 'Плита F', 1600)], { 137867: 1600 });
assert.deepEqual([filePrice('137867'), filePrice(137867), filePrice('0005'), filePrice('1')], [1600, 1600, 10, null]);
assert.deepEqual(
  [fileSource('Плита F').p, fileSource('Плита F').file, fileSource('Петля').file],
  [1600, 'b.csv', 'a.csv'],
);
assert.equal(fileSource('Другая позиция'), null);
assert.deepEqual([loaded().count, loaded().files.length], [2, 2]);
assert.deepEqual([Store.num('price-mat-F', null), Store.num('price-mat-B', null)], [null, 2100]);
dropPrices([{ id: 'mat-F', n: 'Плита F' }]);
assert.deepEqual([Store.num('price-mat-F', null), filePrice('137867'), loaded()], [2000, null, null]);
Store.set('pfile', '{"files":');
assert.equal(fileSource('Плита F'), null, 'поврежденная запись');
console.log('верно  прайс из файла: числа, похожие товары, хранение');
