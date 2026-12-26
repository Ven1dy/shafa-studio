/* Проверка отмены загрузки: закрытые и измененные проекты, проект из ссылки. Код выхода 1, если есть ошибки */
import assert from 'node:assert/strict';

/* Хранилище браузера для Store: модули копии подключаются после замены */
const disk = {};
globalThis.window = {};
globalThis.localStorage = { getItem: k => disk[k] ?? null, setItem: (k, v) => (disk[k] = v) };
globalThis.sessionStorage = { getItem: () => null, setItem() {} };
const from = f => import(`../src/${f}`),
  { Store } = await from('base/store/index.js'),
  { changes } = await from('sections/portal/backup/data.js'),
  { snapshot } = await from('sections/portal/backup/areas.js'),
  { freeName, intoProject, load, loadNew } = await from('sections/portal/backup/load.js'),
  { cancel } = await from('sections/portal/backup/undo.js'),
  { createProject, isLinked, LINKED, openProject, projectOf, projects, saveProject } = await from(
    'sections/portal/projects/list.js',
  );

const fix = p => JSON.stringify({ date: '2026-12-20', rates: { a1: p } }),
  record = (name, closed = '') => JSON.stringify({ name, model: 'wardrobe', made: '2026-12-01', closed, note: '' }),
  start = {
    'all__pr-p1': record('Кухня'),
    'all__pr-p2': record(LINKED),
    p1__fix: fix(7),
    'p1__price-hw-leg': 3,
    'p1__dim-niche': 1500,
  },
  fill = () => {
    openProject(Store.first);
    load('', now => changes(now, start, true));
    assert.deepEqual(snapshot(), start, 'заполнение');
  },
  project = { id: 'p1', name: 'Кухня', model: 'wardrobe', made: '2026-11-05', closed: '2026-12-24', note: 'Дуб' },
  data = { fix: fix(9), 'price-hw-leg': 4, pfile: '{}', 'dim-niche': 1700, 'step-1': true },
  into = (id, file, replace = false) => load('', now => intoProject(now, id, file, replace));

/* Закрытие после загрузки: цены остаются, остальные записи возвращаются */
for (const replace of [false, true]) {
  fill();
  into('p1', { data, project }, replace);
  saveProject('p1', { closed: '2026-12-26' });
  assert.deepEqual(cancel(), ['Цены проекта "Кухня" не возвращены: после загрузки он закрыт.']);
  const { fix: rates, 'price-hw-leg': leg, pfile } = data;
  assert.deepEqual(
    Store.of('p1').all(),
    { fix: rates, 'price-hw-leg': leg, pfile, 'dim-niche': 1500 },
    'цены остались',
  );
  assert.equal(projectOf('p1').closed, '2026-12-26', 'проект закрыт');
}

/* Первый проект закрывается так же */
fill();
into(Store.first, { data });
saveProject(Store.first, { closed: '2026-12-26' });
assert.equal(cancel().length, 1);
assert.deepEqual([Store.get('fix'), Store.get('dim-niche')], [data.fix, undefined], 'первый проект');

/* Закрыт до загрузки: пользователь предупрежден в окне, отмена возвращает и цены */
fill();
saveProject('p1', { closed: '2026-12-26' });
const shut = snapshot();
into('p1', { data });
assert.deepEqual([cancel(), snapshot()], [[], shut], 'закрыт до загрузки');
/* Открыт, пересчитан и снова закрыт в тот же день */
into('p1', { data });
Store.of('p1').set('fix', fix(11));
assert.equal(cancel().length, 1);
assert.equal(Store.of('p1').get('fix'), fix(11), 'новые цены закрытого проекта');

/* Загрузка всех проектов: закрытый проект сохраняет цены и состояние */
fill();
load('все проекты', now => changes(now, { ...start, 'all__pr-p1': record('Кухня 1'), p1__fix: fix(8) }, true));
saveProject('p1', { closed: '2026-12-26' });
assert.equal(cancel().length, 1);
assert.deepEqual([projectOf('p1').closed, Store.of('p1').get('fix')], ['2026-12-26', fix(8)], 'полная копия');

/* Новый проект из файла. Цены, зафиксированные при открытии, правкой не считаются, закрытие и новое название считаются */
const open = { data, project: { ...project, closed: '' } },
  added = () => {
    fill();
    const name = loadNew(open, freeName('Стол'));
    return projects().find(p => p.name === name).id;
  };
Store.of(added()).set('fix', fix(12));
assert.deepEqual([cancel(), snapshot()], [[], start], 'новый проект удален');
for (const [patch, note] of [
  [{ closed: '2026-12-26' }, 'Проект "Стол" не удален: после загрузки он закрыт.'],
  [{ note: 'Белый' }, 'Проект "Стол" не удален: после загрузки он изменен.'],
]) {
  const id = added();
  saveProject(id, patch);
  const before = snapshot();
  assert.deepEqual([cancel(), snapshot()], [[note], before], note);
}

/* Проект, созданный по ссылке, получает из файла с тем же кодом название, дату, заметку и состояние */
fill();
createProject({ name: freeName(LINKED), code: 'p7' });
assert.deepEqual(
  [projectOf('p7').name, isLinked(LINKED + ' 2'), isLinked(LINKED + ' а')],
  [LINKED + ' 2', true, false],
);
const linked = snapshot(),
  file = (name, more) => ({ data, project: { ...project, id: 'p7', name }, ...more }),
  named = (id, name) => into(id, file(name)) && projectOf(id).name;
into('p7', file('Кухня'));
assert.deepEqual(projectOf('p7'), { ...project, id: 'p7', name: 'Кухня 2' }, 'сведения о проекте');
assert.deepEqual(Store.of('p7').all(), data);
assert.deepEqual([cancel(), snapshot()], [[], linked], 'отмена вместе со сведениями');
into('p7', file('Кухня', { data: { 'step-1': true } }));
assert.deepEqual([projectOf('p7').closed, projectOf('p7').made], ['', project.made], 'без цен проект не закрывается');
cancel();
const same = [named('p2', 'Кухня'), named('p1', 'Стол'), named('p7', LINKED)];
assert.deepEqual(same, [LINKED, 'Кухня', LINKED + ' 2'], 'другой код, свое название, временное в файле');

/* Код нового проекта - из файла: напечатанные QR-коды ведут в него. Остатки записей с этим кодом удаляются */
fill();
Store.of('p8').put({ 'step-9': true });
const p8 = { data, project: { ...project, id: 'p8', name: 'Стол' } };
loadNew(p8, freeName('Стол'));
assert.deepEqual([projectOf('p8'), Store.of('p8').all()], [p8.project, data], 'код из файла');
assert.deepEqual([cancel(), snapshot(), Store.of('p8').all()], [[], start, {}], 'отмена');
for (const id of ['p1', Store.first]) {
  fill();
  loadNew({ data, project: { ...project, id } }, freeName('Стол'));
  const kept = { fix: fix(7), 'price-hw-leg': 3, 'dim-niche': 1500 };
  assert.deepEqual([projects().length, Store.of('p1').all()], [4, kept], 'код занят: ' + id);
}

/* Порядок записи: удаляемый проект сначала исключается из списка, новый попадает в список последним */
fill();
const seen = [],
  stage = id => `${projectOf(id) ? 'в списке' : 'нет'} ${Object.keys(Store.of(id).all()).length}`;
Store.on(() => seen.push(`${stage('p1')}, ${stage('p8')}`));
load('', now => changes(now, { 'all__pr-p8': record('Стол'), p8__fix: fix(1), 'p8__step-1': true }, true));
assert.deepEqual([...new Set(seen)], ['нет 3, нет 0', 'нет 0, нет 0', 'нет 0, нет 2', 'нет 0, в списке 2'], 'порядок');

console.log('верно  отмена загрузки, проект из ссылки');
