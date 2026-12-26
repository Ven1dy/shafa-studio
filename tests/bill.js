/* Смета закрытого проекта: запись, проверка чужой записи, независимость от каталога, размеров, расчета и выбора работ */
import assert from 'node:assert/strict';
import { packBill, readBill } from '../src/core/catalog/index.js';

// buy.js подключает разделы страницы: вместо элементов объект, у которого есть любое свойство и вызов
const any = new Proxy(function () {}, {
  get: (t, k) => (k === Symbol.toPrimitive ? () => '' : k === Symbol.iterator ? undefined : any),
  set: () => true,
  apply: () => any,
});
globalThis.window = {};
globalThis.document = { getElementById: () => any, createElement: () => any, querySelectorAll: () => [], body: any };
globalThis.addEventListener = () => {};
globalThis.innerWidth = 1366;
globalThis.matchMedia = () => ({ matches: false, addEventListener() {} });
globalThis.location = { protocol: 'file:', hostname: '', origin: '', pathname: '', search: '', hash: '' };
const { Store } = await import('../src/base/store/index.js');
const { WC } = await import('../src/core/calc/index.js');
const { state } = await import('../src/sections/portal/state.js');
const { buyList } = await import('../src/sections/portal/tabs/buy-list.js');
const { hardware } = await import('../src/sections/portal/tabs/hardware.js');
const { price } = await import('../src/sections/portal/tabs/buy.js');
const { jobSums, setOwn } = await import('../src/sections/portal/tabs/jobs.js');
const { billLines, billSum, origin, otherSum, savedBill } = await import('../src/sections/portal/catalog/bill.js');
const { closeWithBill } = await import('../src/sections/portal/catalog/close.js');
const { ensureFix, reopenProject, setRate } = await import('../src/sections/portal/catalog/rates.js');
const { goods } = await import('../src/sections/portal/catalog/goods.js');
const { buySheets } = await import('../src/sections/portal/export/excel-buy.js');
const { isNew } = await import('../src/base/store/scope.js');
const { bills } = await import('./bills.js');
await Store.start();

/* Расчет портала без страницы */
function count({ b, sheets }) {
  Object.assign(state, { b, sheets, T: WC.totals(b, sheets) });
  state.HARD = hardware(state.T);
  state.BUY = buyList(state.T, state.HARD);
}
/* Строки листа "Смета" без пояснений о датах */
function sheet() {
  let out;
  buySheets((name, rows) => name === 'Смета' && (out = rows));
  return out.slice(
    0,
    out.findIndex(r => !r.length),
  );
}
const seen = () => ({
  lines: billLines().map(x => [x.id, x.n, x.w, x.q, x.u, price(x), origin(x), x.from?.as, x.from?.url]),
  sum: billSum(price),
  jobs: jobSums(price).list.map(j => [j.id, j.name, j.q, j.p, j.sum, j.own]),
  saved: jobSums(price).saved,
  excel: sheet(),
});

/* Закрытие сохраняет все, что показывает смета: свои цены, источники, работы */
setOwn(['hole']);
count(bills[0]);
ensureFix();
Store.set('price-hw-hinge', 77.5);
Store.set('price-hw-rail', 0);
count(bills[0]);
const before = seen();
assert.ok(before.sum > 10000 && before.lines.some(x => x[6] === 'своя цена') && before.lines.some(x => x[5] === 0));
closeWithBill();
assert.ok(savedBill(), 'смета записана и прочитана');
assert.ok(isNew('bill') && isNew('fix'), 'вкладка прежней версии эти записи не затирает');
assert.deepEqual([seen(), otherSum(price)], [before, null]);

/* После закрытия изменились каталог, расчет, своя цена и выбор работ */
goods().forEach(g => setRate(g.key, 9999, 'a.csv'));
count(bills[2]);
Store.set('price-hw-hinge', 1);
setOwn([]);
assert.deepEqual(seen(), before);
assert.ok(Math.abs(otherSum(price) - billSum(price, state.BUY)) < 1e-6 && otherSum(price) !== before.sum);

/* Вариант из ссылки считается по своим размерам */
state.guest = {};
assert.deepEqual([savedBill(), billLines() === state.BUY], [null, true]);
state.guest = null;

/* Открытие удаляет сохраненную смету, повторное закрытие сохраняет новую */
reopenProject();
assert.deepEqual([Store.get('bill'), savedBill(), billLines() === state.BUY], [undefined, null, true]);
const now = seen();
closeWithBill();
assert.deepEqual(seen(), now);

/* Поврежденная и чужая запись: смета считается заново */
const good = JSON.parse(Store.get('bill')),
  bad = change => {
    const v = structuredClone(good);
    change(v);
    return readBill(JSON.stringify(v));
  };
assert.ok(bad(() => {}));
for (const change of [
  v => (v.lines = []),
  v => delete v.jobs,
  v => (v.lines[0] = null),
  v => (v.lines[0].id = '"><img>'),
  v => (v.lines[0].q = -1),
  v => (v.lines[0].p = '5'),
  v => (v.lines[0].n = 5),
  v => (v.lines[0].from = { p: 1, url: 'javascript:alert(1)' }),
  v => (v.lines[0].from = { p: 1, url: 'https://a.b/"onclick="' }),
  v => (v.jobs[0].own = 1),
])
  assert.equal(bad(change), null, String(change));
for (const raw of [undefined, '', '{', 'null', '5', '[]', '{}']) assert.equal(readBill(raw), null);
assert.equal(packBill(good), Store.get('bill'));
Store.set('bill', '{');
assert.ok(billLines() === state.BUY);
console.log(
  `верно  смета закрытого проекта: ${good.lines.length} строк, запись ${Store.get('fix').length} и ${JSON.stringify(good).length} знаков`,
);
