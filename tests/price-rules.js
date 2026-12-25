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

/* Запись из копии данных с другими типами значений не дает исключения */
for (const bad of ['{"files":5}', '{"files":[5,null],"lines":{"Петля":null,"Плита F":{"p":10,"f":1}}}', '5', '[]']) {
  Store.set('pfile', bad);
  Store.set('pfile-arts', bad);
  assert.doesNotThrow(() => [loaded(), fileSource('Плита F'), fileSource('Петля'), filePrice('5')], bad);
  assert.doesNotThrow(() => savePrices('c.csv', [pick('hw-1', 'Петля', 1)], { 5: 10 }), bad);
  assert.deepEqual([fileSource('Петля').p, fileSource('Петля').file, filePrice('5')], [1, 'c.csv', 10], bad);
  dropPrices([]);
}
assert.equal(loaded(), null);

/* Цена пользователя возвращается и для позиции, которой нет в текущей смете */
const prices = (...ids) => ids.map(id => Store.num('price-' + id, null));
const clear = (...ids) => ids.forEach(id => Store.set('price-' + id, null));
Store.set('price-mat-F-k003', 1500);
Store.set('price-hw-hinge', 90);
savePrices('d.csv', [pick('mat-F-k003', 'Плита K003', 1700), pick('hw-hinge', 'Петля', 80)], {});
Store.set('price-hw-hinge', 95);
dropPrices([{ id: 'hw-hinge', n: 'Петля' }]);
assert.deepEqual(prices('mat-F-k003', 'hw-hinge'), [1500, 95]);
clear('mat-F-k003', 'hw-hinge');

/* Цена 0 (очищенное поле) возвращается как 0 */
Store.set('price-hw-conf', 0);
savePrices('e.csv', [pick('hw-conf', 'Конфирмат', 0.9)], {});
assert.equal(Store.num('price-hw-conf', null), null);
dropPrices([{ id: 'hw-conf', n: 'Конфирмат' }]);
assert.equal(Store.num('price-hw-conf', null), 0);
clear('hw-conf');

/* Одна строка сметы под двумя названиями: возвращается цена, вписанная последней */
Store.set('price-mat-H', 1000);
savePrices('f.csv', [pick('mat-H', 'ХДФ в тон антрацита', 900)], {});
Store.set('price-mat-H', 1200);
savePrices('g.csv', [pick('mat-H', 'ХДФ, антрацит', 950)], {});
savePrices('h.csv', [pick('mat-H', 'ХДФ, антрацит', 960)], {});
dropPrices([{ id: 'mat-H', n: 'ХДФ, антрацит' }]);
assert.deepEqual(prices('mat-H'), [1200]);
clear('mat-H');

/* Две строки сметы с одним названием: цена возвращается только той, у которой была */
Store.set('price-mat-F-w908', 2500);
savePrices('i.csv', [pick('mat-F-w908', 'Плита W908', 2000), pick('mat-B-w908', 'Плита W908', 2000)], {});
dropPrices([]);
assert.deepEqual(prices('mat-F-w908', 'mat-B-w908'), [2500, null]);
clear('mat-F-w908');

/* Запись первой версии: цена пользователя лежит числом в строке и возвращается по названию */
const first = { files: [['a.csv', '25.12.2026']], lines: { Петля: { p: 80, f: 0, t: 'Петля', own: 90 } } };
Store.set('pfile', JSON.stringify(first));
dropPrices([{ id: 'hw-hinge', n: 'Петля' }]);
assert.deepEqual(prices('hw-hinge'), [90]);
Store.set('pfile', JSON.stringify(first));
savePrices('j.csv', [pick('hw-hinge', 'Петля', 85)], {});
dropPrices([]);
assert.deepEqual(prices('hw-hinge'), [90], 'число из первой версии переносится при новой загрузке');
clear('hw-hinge');

/* Предел числа артикулов: остаются артикулы нового файла, в том числе с большими номерами */
const many = (from, n, p) => Object.fromEntries(Array.from({ length: n }, (_, i) => [from + i, p]));
savePrices('old.csv', [], many(100000, 500, 1));
savePrices('new.csv', [], many(200000, 4000, 2));
assert.deepEqual([filePrice(203999), filePrice(200000), filePrice(100000)], [2, 2, null], 'предел артикулов');
savePrices('next.csv', [], many(100000, 10, 3));
assert.deepEqual([filePrice(100009), filePrice(200000), filePrice(203999)], [3, 2, null], 'новый файл поверх прежних');
dropPrices([]);
console.log('верно  прайс из файла: числа, похожие товары, хранение');
