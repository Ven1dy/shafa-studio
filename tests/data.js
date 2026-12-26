/* Проверка копии данных и кодов фурнитуры. Код выхода 1, если есть ошибки */
import assert from 'node:assert/strict';
import { WC } from '../src/core/calc/index.js';
import { changes, inverse, kinds, makeFile, makeFull, readFile } from '../src/sections/portal/backup/data.js';
import { hardware, renameOld } from '../src/sections/portal/tabs/hardware.js';

const when = new Date('2026-12-25T10:00:00Z');

/* Копия, сохраненная до появления списка проектов: проект не указан */
const mine = { 'price-mat-F': 1900.5, 'buy-mat-F': true, shelves: '1228,1446|1228,1446', 'dim-niche': 1700 },
  old = readFile(JSON.stringify({ format: 'garderob-data', version: 1, saved: when.toISOString(), data: mine }));
assert.deepEqual(old, { full: false, saved: when, project: undefined, data: mine, skipped: 0 });
assert.deepEqual(
  readFile('{"format":"garderob-data","version":1,"data":{"price-hw-1":5}}').data,
  { 'price-hw-hinge': 5 },
  'прежний ключ фурнитуры',
);

/* Копия проекта: читается вместе с названием, прежняя страница принимает ее как версию 1 */
const kitchen = { id: 'p1', name: 'Кухня', model: 'wardrobe', made: '2026-12-01', closed: '2026-12-24', note: '' },
  one = readFile(makeFile({ ...mine, fix: '{}' }, when, kitchen));
assert.deepEqual([one.project, one.data, one.skipped], [kitchen, { ...mine, fix: '{}' }, 0], 'копия проекта');
assert.equal(JSON.parse(makeFile(mine, when, kitchen)).version, 1);

/* Чужие файлы и недопустимые записи */
for (const text of ['', '{', 'null', '[]', '{"units":"mm","parts":[]}', '{"format":"garderob-data","version":1}'])
  assert.ok(readFile(text).error, 'чужой файл: ' + text);
assert.ok(readFile(JSON.stringify({ format: 'garderob-data', version: 3, data: {} })).error, 'другая версия');
assert.ok(readFile(makeFull(mine, when)).error, 'полную копию нельзя прочитать как данные одного проекта');
const odd = readFile(
  '{"format":"garderob-data","version":1,"data":{"__proto__":"x","constructor":1,"a b":1,"dim-H":{},"dim-P":null,"all__cat-a1":"{}","p1__step-1":true,"step-1":true}}',
);
assert.deepEqual([odd.data, odd.skipped], [{ 'step-1': true }, 7], 'недопустимые записи');

/* Добавление, замена и возврат */
const apply = (data, change) =>
    Object.fromEntries(Object.entries({ ...data, ...change }).filter(([, v]) => v !== null)),
  file = { 'dim-niche': 1650, 'step-1': true };
for (const replace of [false, true]) {
  const change = changes(mine, file, replace),
    after = apply(mine, change);
  assert.deepEqual(after, replace ? file : { ...mine, ...file }, 'загрузка, replace ' + replace);
  assert.deepEqual(apply(after, inverse(mine, change)), mine, 'возврат, replace ' + replace);
}
assert.deepEqual(changes(mine, mine, true), {}, 'совпадающие данные');
assert.deepEqual(kinds({ 'cut-F1-a': true, 'saw-F1-a': 3, 'view-tags': true, fix: '', pfile: '', 'pfile-arts': '' }), [
  ['Отметки работ', 2],
  ['Цены проекта', 1],
  ['Цены из файла', 2],
  ['Прочее', 1],
]);
assert.deepEqual(kinds({ 'pr-p1': '', 'cat-a1': '' }), [
  ['Проекты', 1],
  ['Каталог цен', 1],
]);

/* Коды фурнитуры не повторяются, старый номер строки n соответствует строке n исходного списка */
const b = WC.build({}),
  T = WC.totals(b, Object.fromEntries(WC.MK.map(k => [k, WC.nest(b.rows, k, 12)]))),
  codes = hardware(T).map(h => h[3]);
assert.equal(new Set(codes).size, codes.length, 'коды повторяются');
const START =
  'hinge plate rail rail-n handle confirmat minifix dowel screw-30 screw-15 screw-17 euro screw-14 bracket staple anchor leg glue bar';
START.split(' ').forEach((code, i) => {
  assert.ok(codes.includes(code), 'код удален: ' + code);
  assert.deepEqual(renameOld({ [`price-hw-${i + 1}`]: 5 }), { [`price-hw-${code}`]: 5, [`price-hw-${i + 1}`]: null });
});
assert.deepEqual(renameOld({ 'buy-hw-1': true, 'buy-hw-hinge': true }), { 'buy-hw-1': null }, 'новая запись важнее');
assert.deepEqual(renameOld({ 'price-hw-hinge': 1, 'price-hw-20': 1, 'price-mat-F': 1 }), {}, 'лишние замены');

console.log('верно  копия данных, коды фурнитуры');
