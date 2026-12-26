/* Проверка имен файлов и названия проекта в заказе: латиница, прежние имена первого проекта, экранирование */
import assert from 'node:assert/strict';

// хранилище при загрузке модуля проверяет среду claude.ai, в Node ее нет
globalThis.window = {};
const { WC } = await import('../src/core/calc/index.js');
const { Out } = await import('../src/core/out/index.js');
const { fileName, ownName } = await import('../src/sections/portal/export/file-name.js');
const { orderPage } = await import('../src/sections/portal/export/order-print.js');
const { readBook } = await import('./order-read.js');

const named = (name, id = 'p1abc') => ({ id, name });

/* Первый проект: имена файлов прежние при любом названии, подписи прежние при названии по умолчанию */
for (const file of ['garderob-detalizaciya.xlsx', 'garderob.glb', 'model.json'])
  for (const name of ['Гардероб в нишу', 'Спальня']) assert.equal(fileName(file, named(name, 'garderob')), file);
assert.equal(ownName(named('Гардероб в нишу', 'garderob')), '');
assert.equal(ownName(named('Спальня', 'garderob')), 'Спальня');
assert.equal(ownName(named('Гардероб в нишу')), 'Гардероб в нишу');
assert.equal(ownName(named('Кухня\r\n\u0000 на Лесной ')), 'Кухня на Лесной');

/* Название латиницей */
for (const [name, start] of [
  ['Кухня, Львів', 'kuhnya-lviv'],
  ['Їдальня "Об\u2019єкт 5" ґанок', 'yidalnya-obyekt-5-ganok'],
  ['Подъезд, щит, \u0401лка, Мой', 'podezd-schit-elka-moy'],
  ['И\u0306од', 'yod'],
  ['Caf\u00e9 ../..\\x', 'cafe-x'],
  ['<b>"A&B\'</b>', 'b-a-b-b'],
  ['!!!', 'p1abc'],
  ['日本', 'p1abc'],
])
  assert.equal(fileName('garderob-zakaz.zip', named(name)), start + '-zakaz.zip', name);
assert.equal(fileName('garderob.usdz', named('Кухня')), 'kuhnya.usdz');
assert.equal(fileName('model.json', named('Кухня')), 'kuhnya-model.json');
for (const name of ['щ'.repeat(60), 'аб '.repeat(20), 'я'.repeat(39) + ' я'])
  assert.match(fileName('garderob.glb', named(name)), /^[a-z0-9]([a-z0-9-]{0,38}[a-z0-9])?\.glb$/, name);

/* Заказ: без названия файлы прежние, с названием меняются титул, бланк и prochti.txt, чертежи не меняются */
const b = WC.build({}),
  sheets = Object.fromEntries(WC.MK.map(k => [k, WC.nest(b.rows, k, 12)])),
  o = Out.order(b, sheets),
  info = { ask: [], date: '01.01.2026', art: () => ({ no: '', as: '' }) },
  bad = '<b>"A&B\'</b>',
  plain = Out.orderSheets(o, info),
  own = Out.orderSheets(o, { ...info, name: bad });
assert.deepEqual(Out.orderSheets(o, { ...info, name: '' }), plain);
assert.deepEqual(
  own[0][1].filter(r => r[0] !== 'Проект'),
  plain[0][1],
);
assert.deepEqual(own.slice(1), plain.slice(1));
assert.equal(
  Object.values(readBook(own)['Титул'][0]).includes(bad),
  true,
  'название в книге Excel читается без изменений',
);

const page = orderPage(o, own, bad);
assert.ok(!page.includes(bad) && !page.includes('A&B'), 'название в бланке экранировано');
assert.equal(page.split('&#60;b&#62;&#34;A&#38;B&#39;&#60;/b&#62;').length - 1, 2, 'название в заголовке и на титуле');
assert.ok(orderPage(o, plain, '').includes('<title>Заказ в цех</title>'));

const files = Out.cnc(b, sheets),
  mine = Out.cnc(b, sheets, 'Кухня');
assert.deepEqual(mine.slice(0, -1), files.slice(0, -1), 'чертежи не зависят от названия');
assert.equal(mine.at(-1)[1].replace('Проект: Кухня\r\n', ''), files.at(-1)[1]);
for (const [name, body] of mine.slice(0, -1)) assert.ok(/^[\x00-\x7f]*$/.test(body), name + ': только ASCII');
console.log('верно  имена файлов, название проекта в заказе');
