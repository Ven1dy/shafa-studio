/* Проверка работ "цех или сам": виды отверстий без потерь, наборы, строки сметы. Код выхода 1, если есть ошибки */
import assert from 'node:assert/strict';

globalThis.window = {}; // хранилище проверяет среду claude.ai при загрузке
const { WC } = await import('../src/core/calc/index.js');
const { state } = await import('../src/sections/portal/state.js');
const { JOBS } = await import('../src/sections/portal/tabs/jobs-kinds.js');
const { TOOLS } = await import('../src/sections/portal/tabs/jobs-tools.js');
const { jobLines, jobList, parseOwn, PRESETS } = await import('../src/sections/portal/tabs/jobs-calc.js');
const { inShop, jobSums, ownKey, pickOwn, setOwn, shopLines } = await import('../src/sections/portal/tabs/jobs.js');
const { priced } = await import('../src/sections/portal/tabs/decor-row.js');
const { shopText } = await import('../src/sections/portal/tabs/jobs-text.js');

const sum = (l, f) => l.reduce((a, x) => a + f(x), 0),
  isHole = j => /^job-hole/.test(j.line || j.id),
  PRICE = { 'job-cut': 20, 'job-cut-H': 12, 'job-edge': 47, 'job-hole': 4.5, 'job-hole-cup': 11 },
  price = x => PRICE[x.id] || 0,
  money = l => sum(l, x => x.q * price(x)),
  near = (a, b, name) => assert.ok(Math.abs(a - b) < 1e-6, `${name}: ${a}, нужно ${b}`);

const listed = JOBS.flatMap(j => j.holes || []);
assert.equal(new Set(listed).size, listed.length, 'вид отверстия указан в двух работах');
assert.deepEqual([...listed].sort(), Object.keys(WC.KIND).sort(), 'у каждого вида отверстия есть работа');
for (const j of JOBS) for (const t of j.tools) assert.ok(TOOLS[t], `${j.id}: нет инструмента ${t}`);

function check(T, name) {
  const all = jobList(T, new Set()),
    lines = jobLines(all),
    full = money(lines);
  assert.equal(
    sum(all.filter(isHole), j => j.q),
    T.drilled,
    name + ': отверстия по видам',
  );
  assert.equal(
    sum(lines.filter(isHole), x => x.q),
    T.drilled,
    name + ': отверстия в смете',
  );
  assert.equal(
    sum(lines, x => x.q),
    sum(all, j => j.q),
    name + ': все в цехе без потерь',
  );

  const cuts = f => Math.ceil(sum(T.cuts.filter(f), c => c.len)),
    q = id => lines.find(x => x.id === id)?.q || 0,
    edge = sum(T.edges, e => e.m);
  assert.equal(
    q('job-cut'),
    cuts(c => c.k !== 'H'),
    name + ': распил ЛДСП',
  );
  assert.equal(
    q('job-cut-H'),
    cuts(c => c.k === 'H'),
    name + ': распил ХДФ',
  );
  assert.ok(q('job-edge') >= edge - 1e-6 && q('job-edge') < edge + 2, name + ': кромка с округлением двух видов');
  assert.equal(q('job-notch'), T.notches, name + ': вырезы');

  // любой выбор: цех + снятое = все в цехе, а сумма строк сметы равна сумме цеха
  state.T = T;
  for (const own of [...PRESETS.map(p => p.own), ...JOBS.map(j => [j.id]), JOBS.map(j => j.id)]) {
    setOwn(own);
    const r = jobSums(price);
    near(r.shop + r.saved, full, `${name}, сам ${own}`);
    near(money(shopLines(T).map(priced)), r.shop, `${name}, смета, сам ${own}`);
    near(
      sum(
        T.holes.filter(h => inShop(h.k)),
        h => h.qty,
      ),
      sum(shopLines(T).filter(isHole), x => x.q),
      `${name}, inShop`,
    );
  }
  assert.equal(shopLines(T).length, 0, name + ': все своими силами');
  setOwn([]);
}

for (const niche of [1600, 1650, 1700]) {
  const b = WC.build({ niche });
  check(WC.totals(b, Object.fromEntries(WC.MK.map(k => [k, WC.nest(b.rows, k, 40)]))), `ниша ${niche}`);
}
// новый вид отверстия без записи в JOBS попадает в прочие, вырезов и части видов может не быть
const T = state.T,
  extra = {
    ...T,
    notches: 0,
    drilled: T.drilled + 7,
    holes: [...T.holes, { k: 'zz', n: 'Новый', d: 6, t: 9, qty: 7 }],
  };
check(extra, 'новый вид');
check({ ...T, notches: 0, drilled: 0, holes: [] }, 'без отверстий');

assert.deepEqual([...parseOwn('conf,нет,wall,conf')], ['conf', 'wall'], 'неизвестный ключ пропускается');
for (const bad of [undefined, null, true, 5, '']) assert.equal(parseOwn(bad).size, 0);

// выбор работы, которой нет в текущем составе, сохраняется при смене выбора другой работы
state.T = { ...T, notches: 0 };
setOwn(['notch', 'conf']);
assert.ok(!jobSums(price).list.some(j => j.id === 'notch'), 'вырезов в составе нет');
pickOwn('wall', true);
pickOwn('conf', false);
assert.equal(ownKey(), 'notch,wall');
pickOwn('notch', false);
assert.equal(ownKey(), 'wall');

state.T = T;
setOwn(PRESETS.find(p => p.id === 'best').own);
assert.deepEqual(['eh', 'de', 'hc', 'rc', 'ke', 'sc', 'an'].map(inShop), [true, true, true, true, false, false, false]);
const [shop, own] = shopText(jobSums(price).list).split('Делаю сам');
assert.ok(shop.includes('Эксцентрики') && !shop.includes('Конфирмат') && own.includes('Конфирмат, проход'));
console.log(`верно  работы: ${T.drilled} отверстий по видам, наборы, строки сметы`);
