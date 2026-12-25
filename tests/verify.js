/* Проверка обмера ниши, прогиба полок, нагрузки на фурнитуру и допусков приемки. Код выхода 1, если есть ошибки */
import assert from 'node:assert/strict';
import { WC } from '../src/core/calc/index.js';
import { Verify } from '../src/core/verify/index.js';

const near = (name, have, want, tolerance) =>
    assert.ok(Math.abs(have - want) <= tolerance, `${name}: ${have}, нужно ${want}`),
  six = v => Array(6).fill(v);

/* Узкая плита без опоры у стены совпадает с балкой */
near(
  'балка',
  Verify.plate(1000, 60, 18, { back: false, q: (9.81 * 20) / 6e4 })(500, 30),
  Verify.beam(20, 1000, 60, 18),
  0.1,
);

/* Плита с тремя опорами: коэффициенты Тимошенко 0,01286 и 0,00710 для nu = 0,3, здесь nu = 0,25 */
const D = (Verify.E * 18 ** 3) / 12 / (1 - Verify.NU ** 2),
  middle = b => (Verify.plate(1000, b, 18, { back: true, q: 1e-3, waves: 15 })(500, b) * D) / 1e9;
near('плита 1:1', middle(1000), 0.01286, 0.0006);
near('плита 1:2', middle(500), 0.0071, 0.0004);

for (const niche of [1500, 1650, 1900]) {
  const b = WC.build({ niche }),
    long = (on2, rib) => Verify.shelves(b, { kg: 10, on2, rib }).find(x => x.big),
    { late, max } = long(20);
  near('линейность', long(40).late / late, 2, 0.02);
  assert.ok(long(20, true).late < late, 'царга уменьшает прогиб');
  assert.ok(long(0, true).max >= 20, 'длинная полка с царгой держит 20 кг');
  assert.ok(long(max).k <= 1 && long(max + 1).k > 1, `предел веса, ниша ${niche}`);
}

const p = { niche: 1650, H: 2697 },
  lean = Verify.survey(p, { a: [830, 828, 825, 829, 827, 824], c: [826, 827, 829, 825, 827, 829] }),
  wide = Verify.survey(p, { a: six(850), c: six(850) }),
  flat = {
    a: six(825),
    c: six(825),
    f: [1000, 1000, 1000, 1000],
    t: [1697, 1697],
    d: [WC.DEEP, WC.DEEP, WC.DEEP],
  };
assert.deepEqual([lean.clear, lean.niche, lean.narrow, lean.fits], [1649, 1649, 1653, false], 'наклон стен');
assert.deepEqual(
  [lean.gapL, lean.gapR],
  [
    [7, 5, 2, 6, 4, 1],
    [2, 3, 5, 1, 3, 5],
  ],
  'щели',
);
assert.deepEqual([wide.gap, wide.at, wide.niche], [26, 1650, 1700], 'широкая ниша');
assert.equal(Verify.survey(p, flat).ok, true, 'ровная ниша');
assert.deepEqual(Verify.survey(p, { f: [1000, 1002, 1003, 1001] }).shim, [6, 8, 9, 7], 'подкладки');
assert.equal(Verify.survey(p, { ...flat, t: [1690, 1700] }).ok, false, 'низкий потолок');
assert.equal(Verify.survey(p, { ...flat, d: [1122, 1130, 1130] }).ok, false, 'мало глубины');
assert.deepEqual(Verify.survey(p, { a: [1, null] }).notes, [], 'неполный обмер');

/* Дверь 420 x 2089 x 18 мм при 680 кг/м3 весит 10,74 кг, пять петель держат 22 кг */
const load = (door, drawer, b = WC.build({})) => Verify.fittings(b, { door, drawer }),
  [door, drawer, night] = load(1, 10);
near('вес двери', door.own, 10.7, 0.05);
assert.deepEqual([door.qty, door.hinges, door.limit, door.need, door.ok], [2, 5, 22, 4, true], 'петли');
assert.deepEqual([drawer.qty, drawer.limit, drawer.ok], [10, 30, true], 'направляющие');
assert.deepEqual([night.qty, night.limit, night.ok], [1, null, null], 'тумба без каталожной нагрузки');
assert.equal(load(12, 10)[0].ok, false, 'перегрузка двери');
assert.equal(load(1, drawer.free + 10)[1].ok, true, 'ящик на пределе');
assert.equal(load(1, drawer.free + 10.2)[1].ok, false, 'перегрузка ящика');
assert.equal(load(1, 10, WC.build({ niche: 1900 }))[0].ok, true, 'широкая дверь');

const part = { L: 1000, W: 400 };
assert.equal(Verify.accept(part, { L: 1000.5, W: 399.5, D: 1 }).ok, true, 'в допуске');
assert.equal(Verify.accept(part, { L: 1000.6 }).ok, false, 'длина вне допуска');
assert.equal(Verify.accept(part, { D: -1.1 }).ok, false, 'диагонали вне допуска');

console.log('верно  обмер, прогиб, нагрузка на фурнитуру, приемка');
