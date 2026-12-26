/* Хранилище записей в браузере: области проектов, соседние вкладки, запрет и повреждение localStorage */
import assert from 'node:assert/strict';
import { box, disk, env, KEY, NEW, openTab } from './store-tab.js';

/* Области: первый проект без приставки, остальные записи его не касаются */
box.set(KEY, '{"step-1":true,"dim-niche":1700}');
const a = await openTab();
assert.deepEqual([a.Store.mode, a.Store.ready, a.Store.project], ['local', true, 'garderob']);
assert.deepEqual(a.Store.all(), { 'step-1': true, 'dim-niche': 1700 }, 'прежние записи');
a.Store.shared.set('cat-x', '1');
a.Store.of('p1').put({ 'dim-niche': 1500, empty: '', no: false });
a.Store.open('p1');
a.Store.set('step-2', true);
assert.deepEqual(a.Store.all(), { 'dim-niche': 1500, 'step-2': true });
assert.deepEqual(a.Store.of('garderob').all(), { 'step-1': true, 'dim-niche': 1700 });
assert.deepEqual(a.Store.of('p').all(), {}, 'код p - начало кода p1');
assert.deepEqual(disk(), { 'step-1': true, 'dim-niche': 1700 }, 'прежний ключ');
assert.deepEqual(disk(NEW), { 'all__cat-x': '1', 'p1__dim-niche': 1500, 'p1__step-2': true }, 'новый ключ');
assert.deepEqual(a.events, ['own', 'remote', 'open', 'own']);
a.Store.set('step-2', true);
for (const id of ['p1', 'all', 'P1', 'p_1', '', null, '1a', 'a'.repeat(17)]) a.Store.open(id);
assert.deepEqual([a.events.length, a.Store.project], [4, 'p1'], 'нет изменений - нет событий');
a.Store.open('garderob');
a.Store.put({ 'p1__step-2': null, __proto__x: 1 });
assert.equal(a.Store.of('p1').has('step-2'), true, 'ключ с разделителем не меняет другой проект');

/* Две вкладки с разными проектами: каждая записывает только свои изменения */
const b = await openTab();
b.Store.open('p1');
a.Store.set('step-3', true);
b.Store.set('step-4', true);
assert.deepEqual([disk()['step-3'], disk(NEW)['p1__step-4']], [true, true]);
a.hear('garderob-side');
assert.equal(a.events.at(-1), 'own', 'чужой ключ');
a.hear(NEW);
assert.deepEqual([a.events.at(-1), a.Store.of('p1').has('step-4')], ['remote', true]);

/* Место закончилось: запись остается в памяти, не теряется при событии и попадает в следующую запись */
env.broken = 'write';
a.Store.set('step-5', true);
a.Store.set('step-1', null);
assert.deepEqual([a.Store.mode, a.Store.ready], ['off', true]);
a.hear(KEY);
assert.deepEqual([a.Store.has('step-5'), a.Store.has('step-1')], [true, false]);
env.broken = '';
a.Store.set('step-6', true);
assert.deepEqual([disk()['step-5'], disk()['step-6'], 'step-1' in disk()], [true, true, false]);
box.clear();
a.hear(null);
assert.deepEqual(a.Store.all(), {}, 'хранилище очищено в другой вкладке');

/* Доступ запрещен и поврежденная строка */
env.broken = 'read';
const c = await openTab();
c.Store.set('step-1', true);
assert.deepEqual([c.Store.mode, c.Store.has('step-1')], ['off', true]);
env.broken = '';
for (const text of ['{"step-1":', '5', '[]', 'null']) {
  box.set(KEY, text);
  const d = await openTab();
  d.Store.set('step-1', true);
  d.Store.set('step-2', true);
  assert.deepEqual(disk(), { 'step-1': true, 'step-2': true }, text);
  assert.deepEqual([d.Store.mode, box.get(KEY + '-broken')], ['local', text.endsWith(':') ? text : undefined]);
  box.clear();
}

const order = [];
a.Store.on(() => order.push('второй'));
a.Store.on(() => order.push('первый'), true);
a.Store.open('p4');
assert.deepEqual(order, ['первый', 'второй'], 'порядок подписчиков');
console.log('верно  хранилище: области проектов, вкладки, запрет записи');
