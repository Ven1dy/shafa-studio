/* Проверка сборки по шагам: каждая деталь берется один раз, крепеж по шагам сходится с итогами. Код выхода 1, если есть ошибки */
import assert from 'node:assert/strict';
import { WC } from '../src/core/calc/index.js';
import { Verify } from '../src/core/verify/index.js';
import { hardware } from '../src/sections/portal/tabs/hardware.js';
import { STEPS, setSteps } from '../src/three/film/steps.js';

const MIXES = [
    WC.MIX,
    { drawers: [3, 0], walls: 2, doors: 2 },
    { drawers: [0, 0], walls: 1, doors: 0 },
    { drawers: [0, 5], walls: 3, doors: 2 },
    { drawers: [4, 2], walls: 1, doors: 0 },
    { drawers: [0, 0], walls: 2, doors: 2 },
  ],
  sum = l => l.reduce((a, x) => a + x, 0);
let count = 0;

function check(p) {
  assert.equal(Verify.mixWhy(p), '', 'состав недопустим');
  const b = WC.build(p),
    T = WC.totals(b, Object.fromEntries(WC.MK.map(k => [k, WC.nest(b.rows, k, 1)])));
  setSteps(b);
  const steps = WC.assembly(b, STEPS),
    qty = code => sum(steps.flatMap(s => s.hard.filter(h => h.code === code).map(h => h.qty)));
  assert.equal(steps.length, STEPS.length);

  const ids = steps.flatMap(s => s.parts.flatMap(x => x.v.ids)).sort((x, y) => x - y);
  assert.deepEqual(
    ids,
    b.parts.map(q => q.id),
    'каждая деталь берется один раз',
  );
  assert.equal(sum(steps.flatMap(s => s.parts.map(x => x.qty))), b.parts.length, 'количество деталей');

  steps.forEach((s, i) => {
    const name = `шаг ${i + 1} "${STEPS[i].t}"`;
    assert.ok(s.parts.length || s.from.length || STEPS[i].demo, name + ' пустой');
    for (const n of s.from) assert.ok(n < i, name + ': перемещается то, что еще не собрано');
    for (const h of s.hard) assert.ok(h.qty === null || (Number.isInteger(h.qty) && h.qty > 0), `${name}: ${h.code}`);
  });

  // соединение не раньше, чем взяты обе детали
  const at = {};
  steps.forEach((s, i) => s.parts.forEach(x => x.v.ids.forEach(id => (at[id] = i))));
  for (const j of b.joints) {
    const i = WC.jointStep(STEPS, j.kind, b.parts[j.a].code, b.parts[j.b].code);
    assert.ok(i >= at[j.a] && i >= at[j.b], `${j.kind} ${b.parts[j.a].code}-${b.parts[j.b].code}: шаг ${i + 1}`);
  }

  // суммы по шагам равны итогам расчета
  const holes = Object.fromEntries(T.holes.map(h => [h.k, h.qty])),
    n = k => holes[k] || 0;
  for (const [code, want] of Object.entries({
    confirmat: T.j.conf,
    minifix: T.j.mini,
    dowel: T.j.dow,
    'screw-30': T.j.screw,
    anchor: T.j.anchor,
    hinge: T.j.hinge || 0,
    plate: T.j.hinge || 0,
    rail: T.drawers,
    'rail-n': 1,
    handle: T.doors,
    'screw-15': n('hs'),
    'screw-17': n('hp'),
    euro: n('rc'),
    'screw-14': n('rr') + n('rb'),
    staple: T.staples,
    leg: 8,
  }))
    assert.equal(qty(code), want, code);

  // весь список фурнитуры разнесен по шагам, кроме штанги: ее ставит заказчик
  const used = new Set(steps.flatMap(s => s.hard.map(h => h.code))),
    listed = hardware(T).map(h => h[3]);
  assert.deepEqual(
    listed.filter(c => !used.has(c)),
    ['bar'],
  );
  assert.deepEqual(
    [...used].filter(c => !listed.includes(c)),
    [],
  );
  count++;
  return steps;
}

for (const niche of [1600, 1650, 1700])
  for (const mix of MIXES)
    try {
      check({ niche, ...mix });
    } catch (e) {
      e.message = JSON.stringify({ niche, ...mix }) + ' ' + e.message;
      throw e;
    }

/* Исходный состав: количество на шагах подсчитано вручную по списку соединений */
const base = check({ niche: 1650, ...WC.MIX }),
  on = (i, code) => base[i - 1].hard.find(h => h.code === code)?.qty;
assert.deepEqual(
  [1, 7, 8, 11, 16, 18].map(i => on(i, 'confirmat')),
  [34, 6, 16, 160, 3, 16],
);
assert.deepEqual(
  [3, 10, 17].map(i => on(i, 'anchor')),
  [8, 4, 3],
);
assert.deepEqual([on(5, 'minifix'), on(13, 'rail'), on(14, 'hinge')], [52, 10, 10]);

console.log(`верно  сборка по шагам: проектов ${count}`);
