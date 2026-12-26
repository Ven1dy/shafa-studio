/* Проверка адресов: сборка и разбор, код проекта, прежние адреса. Код выхода 1, если есть ошибки */
import assert from 'node:assert/strict';

// адрес страницы и хранилище читают окно браузера при загрузке модуля
globalThis.window = globalThis;
globalThis.location = new URL('http://localhost/');
const { url, parse, code, key } = await import('../src/base/link/address.js');
const { WC } = await import('../src/core/calc/index.js');

const HOME = 'https://ven1dy.github.io/shafa-studio/',
  d = WC.build({}).p,
  wide = { ...d, niche: 1700 },
  shelves = { ...d, S: [[1228, 1446], [1228]] },
  hash = u => u.slice(HOME.length);

/* Прежние адреса: QR-коды с ними напечатаны и наклеены на детали, менять строки нельзя */
const old = [
  [{ part: '12а', p: d, d }, '#12a'],
  [{ part: '7', p: wide, d }, `#7&c=1700-${d.H}-${d.P}`],
  [{ part: '7', p: shelves, d }, `#7&c=${d.niche}-${d.H}-${d.P}-1228_1446-1228`],
  [{ part: '7', p: { ...d, doors: 0 }, d }, `#7&k=${d.drawers.join('.')}.${d.walls}.0`],
  [{ part: '3б', p: { ...d, M: 'F.x1' }, d }, '#3b&m=F.x1'],
  [{ tab: 'cut', n: 4, p: d, d }, '#v=cut&n=4'],
  [{ tab: 'model', p: d, d, tint: { F: 'oak', B: '112233' } }, '#v=model&t=F.oak-B.112233'],
  [{}, ''],
];
for (const [o, want] of old) {
  assert.equal(url(o), HOME + want, 'адрес без проекта');
  assert.equal(url({ ...o, j: 'garderob' }), HOME + want, 'адрес первого проекта');
}

/* Код проекта */
const other = url({ part: '12а', p: wide, d, j: 'pabc12' });
assert.equal(hash(other), `#12a&j=pabc12&c=1700-${d.H}-${d.P}`, 'адрес другого проекта');
assert.deepEqual(
  parse(hash(other)),
  { tint: {}, part: '12а', j: 'pabc12', p: { niche: 1700, H: d.H, P: d.P, S: null } },
  'разбор адреса другого проекта',
);
assert.equal(parse('#12a').j, undefined, 'без кода');
assert.deepEqual(parse('#j=pabc12'), { tint: {}, j: 'pabc12' }, 'только проект');
assert.equal(parse('#v=buy&j=garderob').j, 'garderob', 'код первого проекта');

/* Неверный код не должен открывать первый проект как обычная ссылка */
for (const j of ['', 'P1', '1p', 'p-1', 'all', 'p'.repeat(17), '%3Cb%3E', '__proto__']) {
  const o = parse('#12a&j=' + j);
  assert.deepEqual([o.bad, o.j, o.part], [true, undefined, '12а'], 'неверный код: ' + j);
}

/* Обычные разделы ссылками не считаются */
for (const h of ['', '#', '#model', '#projects', '#prices', '#labels', '#12z']) assert.equal(parse(h), null, h);

for (const k of ['1', '12а', '12б', '3д']) assert.equal(key(code(k)), k, 'буква исполнения');

console.log('верно  адреса: прежние ссылки, код проекта, неверный код');
