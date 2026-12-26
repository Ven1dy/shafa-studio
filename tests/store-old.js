/* Записи под двумя ключами localStorage: страница прежней версии, копии в прежнем ключе, сбой и повреждение одного ключа */
import assert from 'node:assert/strict';
import { box, disk, env, KEY, NEW, openTab } from './store-tab.js';

/* Прежняя версия читает garderob-v1 при загрузке и при каждой отметке пишет его целиком */
function oldPage() {
  const m = disk();
  return k => {
    m[k] = true;
    box.set(KEY, JSON.stringify(m));
  };
}
const made = t => {
  t.Store.shared.put({ 'pr-p1': '{"name":"Дача"}', 'cat-x': '1' });
  t.Store.of('p1').set('step-1', true);
  t.Store.set('fix', 'F');
};
const FRESH = { 'all__pr-p1': '{"name":"Дача"}', 'all__cat-x': '1', 'p1__step-1': true, fix: 'F' };

/* Открыта до появления проектов и загружена позже: новые записи сохраняются, отметка прежней страницы видна */
box.set(KEY, '{"step-1":true}');
const before = oldPage(),
  a = await openTab();
made(a);
const after = oldPage();
for (const [name, press] of Object.entries({ before, after })) {
  press('old-' + name);
  a.hear(KEY);
  assert.deepEqual(disk(NEW), FRESH, name);
  assert.deepEqual([a.Store.has('old-' + name), a.Store.get('fix')], [true, 'F'], name);
  assert.deepEqual(a.Store.of('p1').all(), { 'step-1': true }, name);
}
assert.ok(!Object.keys(disk()).some(k => k in FRESH), 'в прежнем ключе новых записей нет');
const next = await openTab();
assert.deepEqual([next.Store.get('fix'), next.Store.shared.get('cat-x')], ['F', '1'], 'после перезагрузки');

/* Новые записи в прежнем ключе читаются, garderob-projects важнее. Измененная и удаленная убираются из обоих */
box.clear();
box.set(KEY, JSON.stringify({ ...FRESH, 'step-1': true }));
box.set(NEW, '{"fix":"новая"}');
const b = await openTab();
assert.deepEqual([b.Store.get('fix'), b.Store.shared.get('cat-x')], ['новая', '1']);
b.Store.shared.put({ 'pr-p1': null, 'cat-x': '2' });
b.Store.of('p1').set('step-1', null);
assert.deepEqual(
  [disk(), disk(NEW)],
  [
    { fix: 'F', 'step-1': true },
    { fix: 'новая', 'all__cat-x': '2' },
  ],
);
b.Store.set('fix', null);
assert.deepEqual([(await openTab()).Store.all(), disk()], [{ 'step-1': true }, { 'step-1': true }]);

/* Место закончилось для одного ключа: второй записывается, недостающее добавляется к следующей записи */
box.clear();
box.set(KEY, '{"all__cat-x":"1"}');
const c = await openTab();
env.broken = NEW;
c.Store.shared.set('cat-x', '2');
c.Store.set('step-1', true);
assert.deepEqual([c.Store.mode, disk(), disk(NEW)], ['off', { 'all__cat-x': '1', 'step-1': true }, {}]);
env.broken = '';
c.Store.set('step-2', true);
assert.deepEqual([disk(), disk(NEW)], [{ 'step-1': true, 'step-2': true }, { 'all__cat-x': '2' }]);

/* Удаление, которое не дошло до прежнего ключа, повторяется: проект не возвращается */
box.set(KEY, '{"all__pr-p1":"{}"}');
box.set(NEW, '{"all__pr-p1":"{}"}');
const d = await openTab();
env.broken = KEY;
d.Store.shared.set('pr-p1', null);
d.hear(NEW);
assert.deepEqual([d.Store.shared.all(), disk(NEW), disk()], [{}, {}, { 'all__pr-p1': '{}' }]);
env.broken = '';
d.Store.set('step-1', true);
assert.deepEqual([disk(), disk(NEW)], [{ 'step-1': true }, {}]);

/* Один ключ поврежден: записи второго читаются и не меняются, текст поврежденного сохраняется */
for (const [bad, good, own] of [
  [KEY, NEW, 'step-1'],
  [NEW, KEY, 'fix'],
]) {
  box.clear();
  const fine = good === NEW ? '{"all__cat-x":"1"}' : '{"step-9":true}';
  box.set(bad, '{"x":');
  box.set(good, fine);
  const e = await openTab();
  assert.deepEqual([e.Store.mode, e.Store.shared.get('cat-x') === '1' || e.Store.has('step-9')], ['local', true], bad);
  e.Store.set(own, 'v');
  assert.deepEqual([disk(bad), box.get(good), box.get(bad + '-broken')], [{ [own]: 'v' }, fine, '{"x":'], bad);
  box.set(bad, '{');
  e.hear(bad);
  assert.equal(e.Store.get(own), 'v', 'повреждение во время работы: ' + bad);
}
console.log('верно  хранилище: прежняя версия страницы, два ключа, сбой одного из них');
