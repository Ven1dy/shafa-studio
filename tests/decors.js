/* Проверка замены материалов: стоимость и разница, раскрой под другой лист, каталог, возврат исходных плит */
import assert from 'node:assert/strict';

// модуль ссылок читает адрес страницы при загрузке, в Node его нет
globalThis.window = {};
globalThis.location = { protocol: 'file:', hostname: '', origin: '', pathname: '', search: '' };
const { WC } = await import('../src/core/calc/index.js');
const { Out } = await import('../src/core/out/index.js');
const { Link } = await import('../src/base/link/index.js');
const { costDiff, variantCost } = await import('../src/sections/portal/tabs/decor-cost.js');
const { decor, DECORS, packM, unpackM } = await import('../src/sections/portal/tabs/decor-list.js');

/* Стоимость: листы, кромка, распил; неизвестная цена не считается нулем */
const sheets = [{ len: 10 }, { len: 5 }],
  a = variantCost({ sheets, sheet: 1000, edges: [{ m: 20, p: 10 }], cut: 20 }),
  b = variantCost({ sheets: [{ len: 12 }], sheet: 2500, edges: [{ m: 20, p: 15 }], cut: 20 });
assert.deepEqual(a, { n: 2, len: 15, plates: 2000, edge: 200, cut: 300 });
assert.deepEqual(costDiff(a, b), { sum: 540, gaps: [], plates: 500, edge: 100, cut: -60 });
const c = variantCost({
  sheets,
  sheet: 1000,
  edges: [
    { m: 20, p: 10 },
    { m: 5, p: 0 },
  ],
  cut: 20,
});
assert.equal(c.edge, null);
assert.deepEqual(costDiff(c, b), { sum: 440, gaps: ['edge'], plates: 500, edge: null, cut: -60 });
assert.equal(variantCost({ sheets, sheet: 0, edges: [], cut: 20 }).plates, null, 'лист без цены');
assert.equal(variantCost({ sheets, sheet: 1, edges: [], cut: undefined }).cut, 0, 'распил своими силами');

/* Каталог: одинаковых id и цветов нет, id подходит для ссылки, плита с ценой и страницей */
for (const f of ['id', 'color']) assert.equal(new Set(DECORS.map(d => d[f])).size, DECORS.length, 'повтор ' + f);
for (const d of DECORS) {
  assert.match(d.id, /^[a-z0-9]+$/);
  assert.match(d.color, /^#[0-9a-f]{6}$/);
  assert.ok(d.p > 0 && d.L > d.W && d.url.startsWith('https://kronas.com.ua/'), d.id);
}

/* Раскрой под другой лист: детали внутри обрезки, при рисунке волокон не повернуты */
const p = WC.build({}),
  board = { L: 2750, W: 1830, grain: true },
  area = l => l.reduce((x, s) => x + s.put.reduce((y, q) => y + q.w * q.h, 0), 0);
for (const k of ['F', 'B', 'D']) {
  assert.equal(WC.tooBig(p.rows, k, board).length, 0);
  const l = WC.nest(p.rows, k, 60, board);
  assert.ok(Math.abs(area(l) - area(WC.nest(p.rows, k, 60))) < 1, 'состав деталей ' + k);
  for (const q of l.flatMap(s => s.put)) {
    const r = p.rows[q.n - 1];
    assert.ok(q.x + q.w <= board.L - WC.TRIM + 0.01 && q.y + q.h <= board.W - WC.TRIM + 0.01, 'за краем листа');
    assert.deepEqual([q.w, q.h], [r.cL, r.cW], 'поворот поперек волокна');
  }
}
const long = p.rows.filter(r => r.mat === 'B' && r.cL > 1000 - 2 * WC.TRIM);
assert.deepEqual(WC.tooBig(p.rows, 'B', { L: 1000, W: 600, grain: true }), long);

/* Замена меняет лист, название, кромку и файлы, пильные размеры остаются, возврат полный */
const state = () => JSON.stringify([WC.MAT, WC.EDGE]),
  before = state(),
  M = 'F.w908-B.k003';
assert.equal(packM(unpackM(M)), M);
assert.equal(packM(unpackM('F.1301-B.zzz-H.w908')), '', 'исходная, неизвестная плита и чужой материал отброшены');
WC.swap(unpackM(M));
assert.equal(WC.MAT.F.name, decor('w908').name);
assert.deepEqual([WC.MAT.B.L, WC.MAT.B.grain], [2800, true]);
assert.match(WC.EDGE.P2.name, /W908/);
const swapped = WC.build({});
assert.deepEqual(
  swapped.rows.map(r => [r.cL, r.cW, r.qty]),
  p.rows.map(r => [r.cL, r.cW, r.qty]),
);
const files = Out.cnc(swapped, Object.fromEntries(WC.MK.map(k => [k, WC.nest(swapped.rows, k, 60)]))).map(f => f[0]);
assert.ok(files.includes('raskroy/fasad_w908_1.dxf') && files.includes('raskroy/dub_1.dxf'));
WC.swap({});
assert.equal(state(), before, 'исходные материалы');

/* Ссылка */
const d = WC.build({}).p,
  back = u => Link.parse(new URL(u).hash);
assert.equal(back(Link.url({ tab: 'buy', p: { ...d, M }, d })).m, M);
assert.equal(back(Link.url({ tab: 'buy', p: d, d })).m, undefined);
assert.equal(Link.parse('#v=buy&m=F.<b>').bad, true);
console.log(`верно  замена материалов, плит в каталоге ${DECORS.length}`);
