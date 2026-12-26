/* Проверка порядка сверления: каждое отверстие и вырез один раз, координаты из расчета, подсказки при смене сверла и стороны */
import assert from 'node:assert/strict';
import { WC } from '../src/core/calc/index.js';
import { drillPlan, tips } from '../src/sections/shop/drill-plan.js';

let holes = 0,
  cuts = 0,
  parts = 0;

/* Ход по всем экземплярам: сверло и сторона меняются только вместе с подсказкой */
function walk(v, plan) {
  let tool = '',
    side = null,
    asked = 0;
  for (let n = 0; n < plan.length * v.qty; n++) {
    const s = plan[n % plan.length],
      text = tips(v, plan, n).join('. '),
      start = n % plan.length === 0;
    assert.equal(/Взять деталь/.test(text), start && v.qty > 1, 'экземпляр');
    assert.equal(/Положить деталь/.test(text), start, 'укладка');
    if (!start && s.side !== side) assert.match(text, /Перевернуть|Повернуть/, 'смена стороны');
    if (!start && s.side === side) assert.doesNotMatch(text, /Перевернуть|Повернуть/, 'лишний поворот');
    if (s.h) {
      const now = s.d + 'x' + s.t;
      assert.equal(/верло /.test(text), now !== tool, 'смена сверла');
      if (now !== tool) assert.ok(text.includes('Ø' + String(s.d).replace('.', ',')), 'диаметр в подсказке');
      if (now !== tool && s.t) assert.ok(text.includes(`упор глубины ${s.t} мм`), 'глубина в подсказке');
      tool = now;
    } else assert.equal(/Вырезы/.test(text), start || !plan[(n % plan.length) - 1].cut, 'вырез');
    side = s.side;
    if (text) asked++;
    assert.match(
      tips(v, plan, n, true).join('. '),
      /Положить деталь.*(Поставить сверло|Вырезы)/,
      'после открытия окна',
    );
  }
  return asked;
}

function part(v) {
  const plan = drillPlan(v),
    drilled = plan.filter(s => s.h),
    cut = plan.filter(s => s.cut);
  assert.equal(plan.length, v.holes.length + v.cut.length);
  assert.deepEqual(
    drilled.map(s => s.i).sort((a, b) => a - b),
    v.holes.map((_, i) => i),
    'каждое отверстие один раз',
  );
  assert.deepEqual(
    cut.map(s => s.cut),
    v.cut,
    'вырезы',
  );
  for (const s of drilled) {
    const h = v.holes[s.i];
    assert.equal(s.h, h);
    // оборот перевернут слева направо, остальные стороны без пересчета
    assert.deepEqual([s.x, s.y], [h.f === 2 ? WC.r1(v.L - h.u) : h.u, h.v], 'координаты');
    assert.deepEqual([s.d, s.t, s.side], [h.d, h.thru ? 0 : h.t, h.f || h.side], 'сверло и сторона');
    const row = WC.groups(v).find(g => g.h.kind === h.kind && (g.h.f || g.h.side) === s.side);
    assert.ok(
      row.l.some(p => p[0] === s.x && p[1] === s.y),
      'координаты в таблице раздела',
    );
  }
  // внутри стороны одно сверло с глубиной идет подряд, внутри группы координаты возрастают
  const runs = drilled.filter((s, i) => !i || key(s) !== key(drilled[i - 1])).map(key);
  assert.equal(new Set(runs).size, runs.length, 'сверло возвращается на той же стороне');
  drilled.slice(1).forEach((s, i) => {
    const p = drilled[i];
    if (key(s) === key(p)) assert.ok(s.x > p.x || (s.x === p.x && s.y >= p.y), 'порядок координат');
  });
  if (plan.length) assert.ok(walk(v, plan) >= runs.length, 'подсказок меньше, чем групп');
  holes += drilled.length;
  cuts += cut.length;
  parts++;
}
const key = s => [s.side, s.d, s.t].join();

const MIXES = [{}, { drawers: [3, 0], walls: 2 }, { drawers: [0, 0], walls: 3, doors: 0 }, { drawers: [2, 5] }];
for (const niche of [1600, 1650, 1700])
  for (const mix of MIXES)
    for (const v of WC.build({ niche, ...mix }).variants)
      try {
        part(v);
      } catch (e) {
        e.message = `ниша ${niche}, ${JSON.stringify(mix)}, №${v.key}: ${e.message}`;
        throw e;
      }

/* Оборота в шкафу сейчас нет, порядок для него проверяется на составленной детали */
const two = {
  L: 500,
  W: 300,
  qty: 2,
  lab: ['верх', 'низ', '', ''],
  cut: [],
  holes: [
    { kind: 'eb', d: 5, t: 12, f: 1, u: 40, v: 60, thru: false },
    { kind: 'eb', d: 5, t: 12, f: 2, u: 40, v: 60, thru: false },
    { kind: 'de', d: 8, t: 20, f: 0, side: 'u0', u: 0, v: 90, thru: false },
  ],
};
part(two);
const list = drillPlan(two);
assert.deepEqual([list[1].x, list[1].y], [460, 60]);
assert.deepEqual(tips(two, list, 1), ['Перевернуть деталь слева направо']);
assert.deepEqual(tips(two, list, 2), [
  'Перевернуть деталь слева направо',
  'Повернуть деталь, сверлить левый торец (верх)',
  'Поставить сверло Ø8, упор глубины 20 мм',
]);

console.log(`верно  порядок сверления: исполнений ${parts}, отверстий ${holes}, вырезов ${cuts}`);
