/* Каталог цен: ключи товаров для всех строк сметы, фиксация цен в проекте, закрытый проект, порядок источников цены */
import assert from 'node:assert/strict';
import { changed, packFix, packRate, readFix, readRate } from '../src/core/catalog/index.js';

globalThis.window = {};
globalThis.location = { protocol: 'file:', hostname: '', origin: '', pathname: '', search: '' };
const { WC } = await import('../src/core/calc/index.js');
const { Store } = await import('../src/base/store/index.js');
const { goodOf, goods, keyOfPlate, keyOfRow } = await import('../src/sections/portal/catalog/goods.js');
const { catalogPrice, closeProject, ensureFix, fixed, newer, ownRate, rateOf, refix, reopenProject, setRate } =
  await import('../src/sections/portal/catalog/rates.js');
const { createProject, removeProject, today } = await import('../src/sections/portal/projects/list.js');
const { DECORS } = await import('../src/sections/portal/tabs/decor-list.js');
const { bill, bills, row, SWAPS } = await import('./bills.js');
const { priceOf } = await import('../src/sections/portal/tabs/prices.js');

/* Записи: поврежденные и недопустимые значения */
const rate = { p: 12.5, date: '2026-12-26', src: 'a.csv' };
assert.deepEqual(readRate(packRate(rate)), rate);
for (const text of [undefined, '', '{', '5', '[]', '{}', '{"p":0}', '{"p":-1}', '{"p":"5"}', '{"p":1e7}'])
  assert.equal(readRate(text), null, String(text));
assert.deepEqual(readRate('{"p":5,"date":7}'), { p: 5, date: '', src: '' });
for (const text of [undefined, '{', 'null', '{}', '{"rates":[]}', '{"rates":5}']) assert.equal(readFix(text), null);
assert.deepEqual(readFix('{"date":"x","rates":{"a":5,"b":0,"c":"1","d":null}}'), { date: '', rates: { a: 5 } });
const now = k => ({ a: 7, b: 6, c: 1, d: 0 })[k],
  diff = changed({ rates: { a: 5, b: 6 } }, ['a', 'a', 'b', 'c', 'd'], now);
assert.deepEqual(diff.map(Object.values), [
  ['a', 5, 7],
  ['c', 0, 1],
]);

/* Ключи товаров не повторяются, у одного ключа во всех списках кода одна цена */
const keys = goods().map(g => g.key);
assert.equal(new Set(keys).size, keys.length);
const seen = new Map(),
  same = (art, p) => art && assert.equal(seen.set(art, seen.get(art) ?? p).get(art), p, 'две цены у артикула ' + art);
for (const d of DECORS) {
  same(d.art, d.p);
  for (const e of [d.edge?.thick, d.edge?.thin]) same(e?.art, e?.p);
}

/* Пустое хранилище: цена, пояснение и страница из прайса в коде, фиксация их не меняет */
const plain = () => SWAPS.map(M => bill(M).map(({ id, n, from: f }) => [id, n, f?.p, f?.as, f?.url, f?.also, f?.art])),
  start = plain();
for (const x of bill()) {
  const code = priceOf(x.id, x.n);
  if (!code) assert.equal(x.from, undefined, x.id);
  else for (const f of ['p', 'as', 'url', 'also', 'art']) assert.equal(x.from[f], code[f], x.id + ' ' + f);
  if (code) same(code.art, code.p);
}
assert.equal(fixed(), null);
ensureFix();
assert.deepEqual([fixed().date, row('mat-F').fixed, newer()], [today(), true, []]);
assert.deepEqual(plain(), start, 'смета после фиксации');

/* Цена, появившаяся в каталоге, фиксируется в открытом проекте. После этого у каждой строки есть цена и товар */
const none = goods()
  .filter(g => !g.p)
  .map(g => g.key);
none.forEach(k => setRate(k, 7, 'вписана вручную'));
Store.set('fix', null);
ensureFix();
for (const M of SWAPS)
  for (const b of bills)
    for (const x of bill(M, b)) {
      const none = M && /^edge/.test(x.id) && !x.from; // у плиты каталога нет кромки в тон
      assert.ok(none || (goodOf(x.from.key) && x.from.fixed), `${M} ${x.id}: нет товара`);
    }

/* Рост цен в каталоге и в прайсе кода не меняет смету. В подписи указана фиксация, ссылки на страницу с другой ценой нет */
const plate = keyOfRow('mat-F'),
  code = priceOf('mat-F', ''),
  was = code.p;
setRate(plate, 5000, 'b.csv');
assert.deepEqual([row('mat-F').p, catalogPrice(plate), ownRate(plate).src], [was, 5000, 'b.csv']);
assert.deepEqual(newer([plate, keyOfRow('mat-B')]), [{ key: plate, was, now: 5000 }]);
setRate(plate, 0);
[code.p, goodOf(plate).p] = [3000, 3000];
const old = row('mat-F');
assert.deepEqual([old.p, old.url, old.catalog, old.art], [was, undefined, true, '137867']);
assert.equal(old.as, `зафиксирована в проекте, ${code.about}`);
refix([plate]);
assert.deepEqual([row('mat-F').p, row('mat-F').url, row('mat-F').as], [3000, code.url, code.as]);

/* Закрытый проект: цен нет у товаров, которые были без цены, и у товаров, добавленных в код позже */
none.forEach(k => setRate(k, 0));
Store.set('fix', null);
closeProject();
const closed = plain(),
  text = Store.get('fix');
keys.forEach(k => setRate(k, 9999, 'c.csv'));
[code.p, goodOf(plate).p] = [4000, 4000];
goods().push({ key: 'a999', group: 'Плиты', name: 'Новая', unit: 'лист', p: 50, art: '999', url: '' });
ensureFix();
refix(keys);
assert.deepEqual([Store.get('fix'), newer(), rateOf('a999'), rateOf(none[0])], [text, [], null, null]);
assert.deepEqual(
  plain().map(l => l.map(x => x[2])),
  closed.map(l => l.map(x => x[2])),
);
reopenProject();
ensureFix();
assert.deepEqual([row('mat-F').p, rateOf('a999').p, rateOf(none[0]).p], [3000, 50, 9999], 'снова открытый проект');

/* Цена из файла проекта важнее зафиксированной: сначала по названию, затем по артикулу декора */
const lines = { [WC.HOME.F.name]: { p: 11, f: 0, t: 'x' } };
Store.set('pfile', JSON.stringify({ files: [['p.csv', '1']], lines }));
Store.set('pfile-arts', JSON.stringify({ 1406: 12, 137867: 13 }));
assert.deepEqual([row('mat-F').p, row('mat-F').file], [11, 'p.csv']);
assert.deepEqual([row('mat-F', 'F.w908').p, row('mat-F', 'F.w908').file], [12, true]);
assert.equal(row('mat-F', 'F.w908').key, keyOfPlate(DECORS.find(d => d.id === 'w908')));

/* Цена из файла по названию строки не меняет ее ключ товара */
const known = SWAPS.map(M => bill(M).map(x => [x.n, x.from?.key])),
  all = Object.fromEntries(known.flat().map(([n]) => [n, { p: 11, f: 0, t: 'x' }]));
Store.set('pfile', JSON.stringify({ files: [['p.csv', '1']], lines: all }));
SWAPS.forEach((M, i) =>
  bill(M).forEach(({ n, id, from: f }, j) => {
    assert.ok(f.file === 'p.csv' && f.key, `${M} ${n}: нет ключа`);
    // без цены в каталоге ключа до загрузки файла не было
    if (known[i][j][1]) assert.equal(f.key, known[i][j][1], `${M} ${n}`);
    else assert.ok(!catalogPrice(f.key), id);
  }),
);

/* Новый проект фиксирует цены при открытии, прежний сохраняет свои. В удаленный проект цены не записываются */
const id = createProject({ name: 'Второй', from: 'garderob' });
Store.open(id);
ensureFix();
assert.deepEqual([row('mat-F').p, Store.of('garderob').get('fix').includes('"a137867":3000')], [9999, true]);
Store.open('garderob');
removeProject(id);
Store.open(id);
ensureFix();
assert.equal(Store.get('fix'), undefined);
Store.open('garderob');

/* База отклоняет запись, и цены каждый раз исчезают: число попыток ограничено */
let writes = 0;
Store.on(() => (writes += Store.get('fix') ? 1 : 0));
for (let i = 0; i < 20; i++) {
  Store.put({ fix: null });
  ensureFix();
}
assert.ok(writes > 0 && writes <= 3, 'попыток: ' + writes);
console.log(`верно  каталог цен: товаров ${keys.length}, смет ${SWAPS.length * bills.length}`);
