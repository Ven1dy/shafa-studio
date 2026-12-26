/* Проверка копии всех проектов: загрузка, замена с удалением, отмена, новый проект. Код выхода 1, если есть ошибки */
import assert from 'node:assert/strict';

/* Хранилище браузера для Store: модули копии подключаются после замены */
const disk = {};
globalThis.window = {};
globalThis.localStorage = { getItem: k => disk[k] ?? null, setItem: (k, v) => (disk[k] = v) };
globalThis.sessionStorage = { getItem: () => null, setItem() {} };
const from = f => import(`../src/${f}`),
  { Store } = await from('base/store/index.js'),
  { changes, makeFile, makeFull } = await from('sections/portal/backup/data.js'),
  { readCopy } = await from('sections/portal/backup/read.js'),
  { snapshot } = await from('sections/portal/backup/areas.js'),
  { cancel, freeName, intoProject, load, loadNew, undoName } = await from('sections/portal/backup/load.js'),
  { plan, warnings } = await from('sections/portal/backup/plan.js'),
  { createProject, isLinked, LINKED, openProject, projectOf, projects, removeProject } = await from(
    'sections/portal/projects/list.js',
  );

const when = new Date('2026-12-25T10:00:00Z'),
  rate = p => JSON.stringify({ p, date: '2026-12-20', src: '' }),
  fix = p => JSON.stringify({ date: '2026-12-20', rates: { a1: p } }),
  record = (name, closed = '') => JSON.stringify({ name, model: 'wardrobe', made: '2026-12-01', closed, note: '' }),
  /* Заменяет все хранилище */
  fill = flat => {
    openProject(Store.first);
    load('', now => changes(now, flat, true));
    assert.deepEqual(snapshot(), flat, 'заполнение');
  },
  all = (data, replace) => load('все проекты', now => changes(now, data, replace));

/* Копия одного проекта: название, прежний файл без названия */
const mine = { 'price-mat-F': 1900.5, 'buy-mat-F': true, shelves: '1228,1446|1228,1446', 'dim-niche': 1700 },
  kitchen = { id: 'p1', name: 'Кухня', model: 'wardrobe', made: '2026-12-01', closed: '2026-12-24', note: '' },
  one = readCopy(makeFile({ ...mine, fix: fix(7) }, when, kitchen));
assert.deepEqual([one.project, one.data, one.full], [kitchen, { ...mine, fix: fix(7) }, false], 'копия проекта');
for (const project of [undefined, null, 'x', { id: 'all', name: ' ' }])
  assert.deepEqual(readCopy(makeFile(mine, when, project)).project, { name: '', id: 'garderob' }, 'прежний файл');
assert.ok(readCopy('{').error, 'не копия данных');

/* Полная копия: запись и чтение без изменений */
const full = {
  'step-1': true,
  fix: fix(5),
  all__zz: 1,
  'all__pr-p1': record('Кухня', '2026-12-24'),
  'all__pr-p2': record('Шкаф'),
  'all__cat-a1': rate(10),
  p1__fix: fix(7),
  'p1__buy-mat-F': true,
  'p2__dim-niche': 1500,
};
fill(full);
const copy = readCopy(makeFull(snapshot(), when));
assert.deepEqual(copy, { full: true, saved: when, data: full, skipped: 0 }, 'полная копия');
assert.notEqual(JSON.parse(makeFull(full, when)).version, 1, 'прежняя страница отклоняет полную копию');
fill({});
assert.equal(all(copy.data, false), Object.keys(full).length);
assert.deepEqual(snapshot(), full, 'загрузка в пустое хранилище');
const stored = ['garderob-v1', 'garderob-projects'].map(k => JSON.parse(disk[k] ?? '{}'));
assert.deepEqual(Object.assign({}, ...stored), full, 'записи в браузере');

const broken = {
  ...full,
  'p9__step-1': true, // проекта нет в списке
  'garderob__step-2': true, // первый проект записывается без приставки
  'P1__step-1': true,
  'all__pr-p3': '{}',
  'all__pr-all': record('Общий'),
  'all__cat-a2': rate(-1),
  p1__a__b: 1,
  p2__shelves: 'x'.repeat(100001),
  'p2__step-1': false,
};
const got = readCopy(JSON.stringify({ format: 'garderob-data', version: 2, saved: '', data: broken }));
assert.deepEqual([got.data, got.skipped], [full, 9], 'порченые записи полной копии');

/* Замена с удалением открытого проекта и отмена */
const other = { 'step-2': true, 'all__pr-p1': record('Кухня'), p1__fix: fix(8), 'all__pr-p3': record('Стол') };
openProject('p2');
const now = snapshot(),
  [add, rep] = [false, true].map(replace => changes(now, other, replace));
assert.deepEqual(
  plan(now, other, add, rep).map(r => [r.name, r.add.split(':')[0], r.all.split(':')[0]]),
  [
    ['Гардероб в нишу', 'изменится', 'изменится'],
    ['Кухня', 'изменится', 'изменится'],
    ['Шкаф', 'без изменений', 'удалится'],
    ['Стол', 'добавится', 'добавится'],
    ['Каталог цен', 'без изменений', 'изменится'],
  ],
);
assert.deepEqual(warnings(add, rep), [
  'Проект "Кухня" закрыт. Загрузка изменит его цены.',
  'Проект "Кухня" закрыт. Загрузка снова откроет его.',
  'Кнопка "Заменить все" удалит проекты: "Шкаф".',
]);
all(other, true);
assert.deepEqual([snapshot(), Store.project], [other, Store.first], 'замена');
assert.deepEqual([cancel(), snapshot(), Store.project], [[], full, 'p2'], 'отмена замены');
all(other, false);
assert.deepEqual(snapshot(), { ...full, ...other }, 'добавление');
assert.deepEqual([cancel(), snapshot(), undoName()], [[], full, ''], 'отмена добавления');

/* Отмена возвращает данные в проект, куда загружали. Цены проекта сохраняются, если в файле их нет */
load('Кухня', x => intoProject(x, 'p1', { data: mine }, true));
assert.deepEqual(Store.of('p1').all(), { ...mine, fix: fix(7) }, 'загрузка в проект');
openProject(Store.first);
Store.set('step-5', true);
cancel();
assert.deepEqual(snapshot(), { ...full, 'step-5': true }, 'отмена при другом открытом проекте');
Store.set('step-5', null);

/* Проект, удаленный после загрузки, отмена не восстанавливает по частям */
load('Кухня', x => intoProject(x, 'p1', { data: mine }, true));
removeProject('p1');
const without = snapshot();
cancel();
assert.deepEqual(snapshot(), without, 'удаленный проект');
fill(full);

/* Новый проект из файла: состояние и цены из файла, отмена удаляет его, если в нем нет новых записей */
assert.equal(loadNew(one, freeName('Кухня')), 'Кухня 2');
const made = projects().find(p => p.name === 'Кухня 2');
assert.deepEqual([Store.of(made.id).all(), made.closed, made.made], [one.data, kitchen.closed, kitchen.made]);
openProject(made.id);
Store.set('fix', fix(9));
assert.deepEqual([cancel(), snapshot(), Store.project], [[], full, Store.first], 'отмена нового проекта');
loadNew(one, freeName('Кухня'));
const edited = projects().find(p => p.name === 'Кухня 2').id;
Store.of(edited).set('step-7', true);
assert.deepEqual([cancel(), projectOf(edited)?.name], [['Кухня 2'], 'Кухня 2'], 'в проекте есть новые записи');
assert.equal(freeName('я'.repeat(80)).length, 60);

/* Проект, созданный по ссылке, получает название из файла с тем же кодом. Отмена возвращает временное название */
fill({ ...full, 'all__pr-p2': record(LINKED) });
createProject({ name: freeName(LINKED), code: 'p7' });
assert.deepEqual(
  [projectOf('p7').name, isLinked(LINKED + ' 2'), isLinked(LINKED + ' кухня')],
  [LINKED + ' 2', true, false],
);
const linked = snapshot(),
  from7 = name => ({ data: mine, project: { ...kitchen, id: 'p7', name } }),
  into = (id, name) => load('', x => intoProject(x, id, from7(name), false)) && projectOf(id).name;
assert.deepEqual([into('p7', 'Кухня'), Store.of('p7').get('dim-niche')], ['Кухня 2', 1700], 'название из файла');
assert.deepEqual([cancel(), snapshot()], [[], linked], 'отмена вместе с названием');
const same = [into('p2', 'Кухня'), into('p1', 'Стол'), into('p7', LINKED)];
assert.deepEqual(same, [LINKED, 'Кухня', LINKED + ' 2'], 'другой код, свое название, временное в файле');

console.log('верно  копия всех проектов и каталога цен');
