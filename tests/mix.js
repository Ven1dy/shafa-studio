/* Проверка состава шкафа: исходный состав не изменился, все сочетания ящиков, перегородок и дверей собираются. Код выхода 1, если есть ошибки. */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { WC } from '../src/core/calc/index.js';
import { Verify } from '../src/core/verify/index.js';
import { crossings, cutting, fittings, numbers, supports } from './checks.js';

/* Отпечаток исходного состава: детали, отверстия, соединения, строки. Меняется только вместе с самим шкафом */
const PRINT = '6e69ea1ad9821d77';
const print = b =>
  createHash('sha256')
    .update(
      JSON.stringify([
        b.parts.map(q => [q.id, q.n, q.code, q.box, q.e, q.holes, q.cutouts]),
        b.joints,
        b.rows.map(r => [r.n, r.code, r.mat, r.L, r.W, r.qty, r.e]),
        b.variants.map(v => [v.key, v.ids]),
      ]),
    )
    .digest('hex')
    .slice(0, 16);

const base = WC.build({});
assert.equal(print(base), PRINT, 'исходный состав изменился');
assert.equal(base.parts.length, 120);
assert.equal(
  base.parts.reduce((a, q) => a + q.holes.length, 0),
  991,
);
assert.equal(print(WC.build({ ...WC.MIX })), PRINT, 'явно заданный исходный состав');

const N = [0, 1, 2, 3, 4, 5],
  PAIRS = N.flatMap(l => N.map(r => [l, r]));
let built = 0,
  refused = 0;
for (const niche of [1500, 1560, 1650, 1900])
  for (const drawers of PAIRS)
    for (const walls of [0, 1, 2, 3])
      for (const doors of [0, 2]) {
        const p = { niche, drawers, walls, doors };
        if (Verify.mixWhy(p)) {
          assert.ok(!walls && niche > 1560, 'отказ без причины ' + JSON.stringify(p));
          refused++;
          continue;
        }
        try {
          const b = WC.build(p);
          assert.deepEqual([...new Set(b.errs)], []);
          assert.equal(b.parts.filter(q => q.code === 'per').length, walls);
          assert.equal(b.parts.filter(q => q.code === 'door').length, doors);
          assert.equal(b.parts.filter(q => q.code === 'df').length, drawers[0] + drawers[1]);
          crossings(b);
          supports(b);
          numbers(b);
          // 2 и 4 ящика дают те же детали, что 4 и 2
          if (drawers[0] >= drawers[1]) fittings(b, cutting(b));
          built++;
        } catch (e) {
          e.message = JSON.stringify(p) + ' ' + e.message;
          throw e;
        }
      }

/* Нагрузка: разрешенный состав держит 20 кг на длинной полке при любой нише */
for (let niche = 1500; niche <= 1900; niche += 50)
  for (const walls of [0, 1, 2, 3]) {
    const { max } = Verify.shelves(WC.build({ niche, walls }), { kg: 0, on2: 0, rib: true }).find(q => q.big);
    assert.equal(!Verify.mixWhy({ ...WC.MIX, niche, walls }), max >= 20, `ниша ${niche}, перегородок ${walls}`);
  }
for (const p of [{ doors: 1 }, { drawers: [6, 0] }, { drawers: [1] }, { walls: 4 }, { walls: 1.5 }])
  assert.ok(Verify.mixWhy({ niche: 1650, ...WC.MIX, ...p }), 'должен быть отказ ' + JSON.stringify(p));

console.log(`верно  состав: сочетаний ${built}, отказов ${refused}`);
