/* Список проектов: чтение записей, создание, копия размеров, удаление, последний открытый проект */
import assert from 'node:assert/strict';
import { nameWrong, newId, packProject, readProject } from '../src/core/project/index.js';

const box = () => {
  const map = new Map();
  return { getItem: k => map.get(k) ?? null, setItem: (k, v) => map.set(k, v), clear: () => map.clear() };
};
globalThis.window = {};
globalThis.addEventListener = () => {};
globalThis.localStorage = box();
globalThis.sessionStorage = box();
const { Store } = await import('../src/base/store/index.js');
const { createProject, current, openProject, projectOf, projects, remembered, removeProject, saveProject, today } =
  await import('../src/sections/portal/projects/list.js');
const LAST = 'garderob-project',
  ids = () => projects().map(p => p.id);
await Store.start();

/* Запись проекта: недопустимые поля заменяются, без названия проекта нет */
const full = { name: 'Кухня', model: 'wardrobe', made: '2026-12-26', closed: '', note: 'адрес' };
assert.deepEqual(readProject(packProject(full)), full);
for (const text of [undefined, null, '', '{', 'null', '5', '[]', '{}', '{"name":5}', '{"name":" "}'])
  assert.equal(readProject(text), null, String(text));
assert.deepEqual(readProject('{"name":" А ","model":"constructor","made":5,"closed":"вчера","note":{}}'), {
  name: 'А',
  model: 'wardrobe',
  made: '',
  closed: '',
  note: '',
});
assert.equal(readProject(JSON.stringify({ name: 'я'.repeat(90) })).name.length, 60);

/* Название и код */
assert.equal(nameWrong('Кухня', ['Шкаф']), '');
for (const name of ['', '  ', 'я'.repeat(61), ' кухня ']) assert.ok(nameWrong(name, ['Кухня']), name);
const taken = [];
for (let i = 0; i < 1296; i++) taken.push(newId(taken, 1.8e12, 0.999999));
assert.equal(new Set(taken).size, 1296, 'коды не повторяются');
assert.ok(taken.every(Store.isId));

/* Первый проект есть всегда, исходное название меняется */
assert.deepEqual([ids(), current().name, current().closed], [['garderob'], 'Гардероб в нишу', '']);
saveProject('garderob', { name: 'Спальня' });
assert.deepEqual([current().name, ids()], ['Спальня', ['garderob']]);
Store.shared.set('pr-garderob', '{');
assert.equal(current().name, 'Гардероб в нишу', 'поврежденная запись первого проекта');

/* Новый проект: из другого берутся размеры, полки, состав и плиты, остальное не копируется */
const sizes = { 'dim-niche': 1700, 'dim-H': 2600, shelves: '1|2', mix: 'm', decors: 'F.w908' };
Store.put({ ...sizes, 'step-1': true, 'price-mat-F': 5, fix: '{}', pfile: '{}', 'own-pieces': 'B.900.400.1' });
const first = Store.all(),
  a = createProject({ name: ' Дача ', note: 'адрес', from: 'garderob' });
assert.deepEqual(Store.of(a).all(), sizes);
assert.deepEqual(projectOf(a), {
  id: a,
  name: 'Дача',
  model: 'wardrobe',
  made: today(),
  closed: '',
  note: 'адрес',
});
assert.equal(Store.project, 'garderob', 'создание не открывает проект');
const b = createProject({ name: 'Кухня', from: a }),
  empty = createProject({ name: 'Пустой' });
assert.deepEqual([Store.of(b).all(), Store.of(empty).all()], [sizes, {}]);
Store.of(a).set('dim-niche', 1500);
assert.deepEqual([Store.of(b).num('dim-niche'), Store.num('dim-niche')], [1700, 1700], 'копия не связана с исходным');

/* Проект с кодом из ссылки: остальные проекты прежние, при удалении не остается записей */
const others = ids();
assert.equal(createProject({ name: 'Проект из ссылки', code: 'pabc12' }), 'pabc12');
assert.deepEqual([projectOf('pabc12').name, projectOf('pabc12').made], ['Проект из ссылки', today()]);
assert.deepEqual([ids().length, Store.of('pabc12').all()], [others.length + 1, {}]);
removeProject('pabc12');
assert.deepEqual(ids(), others);

/* Недопустимые записи списка пропускаются */
const before = ids();
Store.shared.put({ 'pr-px': '{"name":', 'pr-P5': packProject(full), 'pr-all': packProject(full), 'pr-py': 5 });
assert.deepEqual(ids(), before);
assert.deepEqual([projectOf('px'), projectOf('py')], [null, null]);
Store.shared.put({ 'pr-px': null, 'pr-P5': null, 'pr-all': null, 'pr-py': null });

/* Последний открытый проект вкладки важнее последнего в браузере */
openProject(a);
assert.deepEqual([Store.project, current().name, remembered()], [a, 'Дача', a]);
localStorage.setItem(LAST, b);
assert.equal(remembered(), a);
sessionStorage.clear();
assert.equal(remembered(), b);
localStorage.setItem(LAST, 'не код');
assert.equal(remembered(), 'garderob');

/* Удаление открытого проекта: записей не остается, открывается первый, другие проекты прежние */
openProject(a);
Store.put({ 'step-1': true, fix: '{}' });
const steps = [];
Store.on(() => projectOf(a) || steps.push(Object.keys(Store.of(a).all()).length));
removeProject(a);
assert.ok(steps[0] > 0 && steps.at(-1) === 0, 'проект убирается из списка раньше своих записей');
const raw = localStorage.getItem('garderob-v1') + localStorage.getItem('garderob-projects');
assert.ok(!raw.includes(a), 'в браузере остались записи');
assert.deepEqual([Store.project, remembered(), projectOf(a)], ['garderob', 'garderob', null]);
assert.deepEqual([Store.all(), Store.of(b).all()], [first, sizes]);
localStorage.setItem(LAST, b);
sessionStorage.clear();
removeProject(b);
assert.equal(remembered(), 'garderob', 'удаленный проект больше не открывается');
removeProject('garderob');
assert.deepEqual([Store.all(), ids()], [first, ['garderob', empty]], 'первый проект не удаляется');
console.log('верно  список проектов: записи, копия, удаление');
