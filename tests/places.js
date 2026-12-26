/* Проверка мест хранения и записей о вещах: id, объемы, названия, поиск, перенос. Код выхода 1, если есть ошибки */
import assert from 'node:assert/strict';
import { WC } from '../src/core/calc/index.js';
import { kinds } from '../src/sections/portal/backup/data.js';
import { lost, merge, moved, pack, records, search, split } from '../src/sections/portal/where/data.js';

const cross = (a, z) => [0, 1, 2].every(i => a[i] < z[i] + z[i + 3] - 0.01 && z[i] < a[i] + a[i + 3] - 0.01),
  inside = (a, z) => [0, 1, 2].every(i => a[i] >= z[i] - 0.01 && a[i] + a[i + 3] <= z[i] + z[i + 3] + 0.01),
  ids = b => WC.places(b).map(p => p.id),
  drawersOf = b => [...new Set(b.parts.filter(q => q.move?.t === 'drawer').map(q => q.move.id))];

function check(p) {
  const b = WC.build(p),
    list = WC.places(b),
    about = JSON.stringify(p),
    stand = b.parts.filter(q => q.layer === 'tumba').map(q => q.box),
    low = [0, 1, 2].map(i => Math.min(...stand.map(q => q[i]))),
    night = [...low, ...low.map((v, i) => Math.max(...stand.map(q => q[i] + q[i + 3])) - v)],
    closet = [0, 0, 0, b.W, b.p.H, WC.DEEP],
    still = b.parts.filter(q => !q.move);
  assert.equal(new Set(list.map(q => q.id)).size, list.length, 'id повторяются ' + about);
  assert.equal(new Set(list.map(q => q.name)).size, list.length, 'названия повторяются ' + about);
  for (const [i, q] of list.entries()) {
    const text = `${q.id} ${about}`;
    assert.match(q.id, /^[a-z][\w-]{0,75}$/, text);
    assert.ok(
      q.box.slice(3).every(v => v > 90),
      'малый объем ' + text,
    );
    assert.ok(inside(q.box, q.kind === 'stand' ? night : closet), 'вне шкафа ' + text);
    for (const z of list.slice(i + 1)) assert.ok(!cross(q.box, z.box), `${text} и ${z.id} пересекаются`);
    if (!q.move)
      for (const z of still) assert.ok(!cross(q.box, z.box), `${text}: внутри деталь ${z.code} ${z.box.join()}`);
    assert.equal(WC.placeName(b, q.id), q.name);
  }
  assert.deepEqual(
    list
      .filter(q => q.move)
      .map(q => q.move.id)
      .sort(),
    drawersOf(b).sort(),
    'ящики ' + about,
  );
  assert.equal(list.filter(q => q.kind === 'shelf').length, b.parts.filter(q => /^(sh|sn)$/.test(q.code)).length);
  assert.equal(list.filter(q => q.kind === 'top').length, b.p.walls + 1);
  return b;
}

let built = 0;
for (const niche of [1600, 1650, 1700])
  for (const [drawers, walls, doors] of [
    [[5, 5], 1, 2],
    [[3, 0], 2, 2],
    [[0, 4], 3, 0],
    [[1, 2], 1, 0],
  ])
    for (const S of [
      undefined,
      [
        [1228, 1600],
        [1200, 1400, 1660, 1862],
      ],
    ]) {
      check({ niche, drawers, walls, doors, ...(S && { S }) });
      built++;
    }

/* Высота полок не влияет на id, замена ящиков полками не меняет id верхних мест */
const base = WC.build({}),
  lower = WC.SH0.map(y => y - 5);
assert.deepEqual(ids(WC.build({ S: [lower, WC.SH0] })), ids(base), 'сдвиг полок');
assert.deepEqual(ids(WC.build({ niche: 1700, H: 2650 })), ids(base), 'другая ниша');
const fewer = WC.build({ drawers: [3, 5] });
assert.deepEqual(
  ids(base).filter(id => !ids(fewer).includes(id)),
  ['l-d3', 'l-d4'],
  'состав 3 и 5 ящиков',
);
const name = (b, id) => WC.placeName(b, id);
assert.deepEqual(
  [name(base, 'l-u2'), name(fewer, 'l-u2'), name(base, 'r-d1'), name(fewer, 'l-d4'), name(base, 'top-0')],
  [
    'Левый модуль, полка 3 снизу',
    'Левый модуль, полка 4 снизу',
    'Правый модуль, ящик 2 снизу',
    'Левый модуль, ящик 5 снизу',
    'Над проходом, секция 1 слева',
  ],
);
assert.ok(!WC.places(base).some(p => p.name === name(base, 'l-n0')), 'название исчезнувшей полки занято');

/* Записи: разбор, поиск, перенос */
assert.deepEqual(split(' Шапки,шарф\n\n  зимние   ботинки , ШАПКИ,'), ['Шапки', 'шарф', 'зимние ботинки']);
const all = {
    'put-l-d1': 'Шапки, шарф',
    'put-l-d4': 'шарф, пояс',
    'put-rod': 'Т\u0451плое пальто',
    'dim-H': 5,
    'put-r-d0': 7,
  },
  rec = records(all);
assert.deepEqual(Object.keys(rec), ['l-d1', 'l-d4', 'rod']);
assert.deepEqual(lost(rec, WC.places(fewer)), ['l-d4']);
assert.deepEqual(search(rec, 'ТЕПЛ'), [{ id: 'rod', item: 'Т\u0451плое пальто' }]);
assert.deepEqual(search(rec, 'т\u0451пл паль').length, 1);
assert.deepEqual(
  search(rec, 'ап').map(q => q.item),
  ['Шапки'],
);
assert.deepEqual([search(rec, ' '), search(rec, 'лыжи')], [[], []]);
assert.deepEqual(moved(rec, 'l-d4', 'l-d1'), { 'put-l-d1': pack(['Шапки', 'шарф', 'пояс']), 'put-l-d4': null });
// правки в поле ввода и на другом устройстве: добавленное и удаленное с обеих сторон сохраняется
assert.deepEqual(merge(['шапка', 'шарф'], ['шапка', 'пояс'], ['Шапка', 'шарф', 'зонт']), ['шапка', 'пояс', 'зонт']);
assert.deepEqual(merge(['шапка', 'шарф'], ['шапка', 'шарф', 'пояс'], ['шарф']), ['шарф', 'пояс']);
assert.deepEqual(merge([], ['перчатки'], ['шапка']), ['перчатки', 'шапка']);
assert.deepEqual(kinds({ 'put-rod': 'пальто' }), [['Где что лежит', 1]]);

console.log(`верно  места хранения: составов ${built}, записи и поиск`);
