/* Ключи товаров каталога: список действующих и прежних ключей, замены ключей, примечания к ценам */
import assert from 'node:assert/strict';
import { before, carried } from '../src/core/catalog/index.js';

globalThis.window = {};
globalThis.location = { protocol: 'file:', hostname: '', origin: '', pathname: '', search: '' };
const { Store } = await import('../src/base/store/index.js');
const { goodOf, goods, keyOfRow } = await import('../src/sections/portal/catalog/goods.js');
const { MOVED } = await import('../src/sections/portal/catalog/moved.js');
const { closeProject, ensureFix, fixed, ownRate, refix, reopenProject, setRate } =
  await import('../src/sections/portal/catalog/rates.js');
const { priceOf } = await import('../src/sections/portal/tabs/prices.js');
const { DECORS } = await import('../src/sections/portal/tabs/decor-list.js');
const { bill, row, SWAPS } = await import('./bills.js');

/* Все ключи, под которыми записывались цены. Новый ключ добавляется, прежний не удаляется */
const KNOWN = (
  'a00447 a01354 a01406 a07733 a07928 a08105 a107073 a110828 a111466 a111563 a111565 a111710 a121617 a129789 a133262 ' +
  'a136948 a137843 a137867 a137908 a137944 a139057 a140702 a140707 a24735 a26087 a26112 a26206 a26207 a26233 a50527 ' +
  'a50662 a66984 a73333 a76758 a76770 a77218 a84976 a84977 a97053 a97081 a98825 dec-swbel edge-P2 hw-anchor hw-bar ' +
  'hw-bracket hw-glue hw-handle hw-hinge hw-leg hw-minifix hw-plate hw-rail hw-screw-14 hw-staple job-cut job-cut-H ' +
  'job-edge job-hole job-hole-cup job-notch'
).split(' ');
const added = goods()
    .map(g => g.key)
    .filter(k => !KNOWN.includes(k)),
  // действующий ключ после всех замен, null - товар удален, undefined - замена не указана
  last = (k, seen = []) => (goodOf(k) || !k || seen.includes(k) ? k : last(MOVED[k], [...seen, k]));
for (const k of KNOWN)
  assert.ok(
    last(k) === null || goodOf(last(k)),
    `Товара с ключом ${k} больше нет: проекты потеряют зафиксированную цену. Добавьте в MOVED в ` +
      `src/sections/portal/catalog/moved.js строку '${k}': 'новый ключ', если у товара сменился артикул или id, ` +
      `или '${k}': null, если товар удален. Новые ключи в коде: ${added.join(', ') || 'нет'}.`,
  );
assert.deepEqual(added, [], 'Новые ключи товаров: добавьте их в KNOWN в tests/catalog-keys.js, прежние не удаляйте.');

/* Несколько замен подряд, слияние, замена и возврат */
assert.deepEqual(before('c', { a: 'b', b: 'c', x: 'c', y: null }), ['b', 'a', 'x']);
assert.deepEqual([before('a', { a: 'b', b: 'a' }), before('a', {})], [['b'], []]);
assert.deepEqual(carried({ a: 1 }, { a: 'b', b: 'c', z: null }), { a: 1, b: 1, c: 1 });
assert.deepEqual(carried({ a: 1, b: 2 }, { a: 'b' }), { a: 1, b: 2 }, 'цена по новому ключу важнее');

/* Примечание относится к цене в коде, описание товара - к любой */
const extra = ['распродажа', 'цена из поиска', '2,70', '1,44'],
  has = f => extra.some(t => f?.as.includes(t)),
  minifix = priceOf('', 'Эксцентриковая стяжка'),
  wood = 'F.' + DECORS.find(d => d.note && d.art).id;
assert.deepEqual([row('mat-F'), row('mat-F', wood), row('hw-minifix')].map(has), [true, true, true]);
ensureFix();
goods().forEach(g => setRate(g.key, 2500, 'a.csv'));
refix(goods().map(g => g.key));
for (const M of SWAPS) for (const x of bill(M)) assert.ok(!has(x.from) && !x.from?.note, `${M} ${x.n}: ${x.from?.as}`);
assert.equal(row('mat-F').as, 'зафиксирована в проекте, артикул 137867');
assert.equal(row('hw-minifix').as, 'зафиксирована в проекте, ' + minifix.about);
assert.match(row('edge-A0').as, /аналог MAAG .* толще на 0,2 мм/);
Store.set('pfile-arts', JSON.stringify({ [+row('mat-F', wood).art]: 12 }));
assert.deepEqual([row('mat-F', wood).p, has(row('mat-F', wood))], [12, false], 'цена из файла проекта');
goods().forEach(g => setRate(g.key, 0));
Store.put({ fix: null, 'pfile-arts': null });

/* Товар в каталоге: описание аналога и признак цены из поиска */
const about = id => goodOf(keyOfRow(id)).about;
assert.deepEqual([about('edge-A2'), about('mat-F')], [priceOf('edge-A2', '').about, 'артикул 137867']);
assert.equal(goodOf('hw-minifix').note, 'эксцентрик 2,70 и болт 1,44');
const found = goods().filter(g => !g.listed);
assert.deepEqual(
  found.map(g => g.key).sort(),
  DECORS.filter(d => /из поиска/.test(d.note))
    .map(d => (d.art ? 'a' + d.art : 'dec-' + d.id))
    .sort(),
);

/* Артикул сменился: цены открытого и закрытого проекта и каталога читаются по прежнему ключу */
const code = priceOf('mat-F', ''),
  good = goodOf('a137867');
setRate('a137867', 1800, 'b.csv');
closeProject();
const saved = Store.get('fix');
[code.art, good.key, code.p, good.p] = ['new', 'anew', 4000, 4000];
assert.equal(row('mat-F'), undefined, 'без строки в MOVED цены нет');
MOVED.a137867 = 'amid';
MOVED.amid = 'anew';
Store.set('fix', saved + ' '); // разобранная запись хранится до изменения текста
assert.deepEqual([row('mat-F').p, row('mat-F').key, row('mat-F').fixed], [1800, 'anew', true]);
reopenProject();
ensureFix();
assert.deepEqual([row('mat-F').p, ownRate('anew').src], [1800, 'b.csv'], 'открытый проект');
setRate('anew', 2100, 'c.csv');
assert.deepEqual([ownRate('anew').p, fixed().rates.anew], [2100, 1800]);
refix(['anew']);
assert.equal(row('mat-F').p, 2100);
setRate('anew', 0);
assert.deepEqual([ownRate('anew'), Store.shared.get('cat-a137867')], [null, undefined], 'возврат цены прайса');

/* Прежний ключ остался у другого товара: его запись каталога не читается и не удаляется */
MOVED.a107073 = 'anew';
setRate('a107073', 777, 'd.csv');
assert.equal(ownRate('anew'), null);
setRate('anew', 5, 'd.csv');
setRate('anew', 0);
assert.equal(ownRate('a107073').p, 777);
console.log(`верно  ключи товаров: ${KNOWN.length}, замены ключей, примечания к ценам`);
