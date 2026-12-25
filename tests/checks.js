/* Проверки собранного шкафа: пересечения, опоры, номера и количества, раскрой, фурнитура */
import assert from 'node:assert/strict';
import { WC } from '../src/core/calc/index.js';
import { Verify } from '../src/core/verify/index.js';
import { hardware } from '../src/sections/portal/tabs/hardware.js';

const near = (a, b) => Math.abs(a - b) < 0.11,
  hits = (a, b) => [0, 1, 2].every(k => Math.min(a[k] + a[k + 3], b[k] + b[k + 3]) - Math.max(a[k], b[k]) > 0.05);

/* Пересечения деталей с учетом вырезов, вместе с ручками, опорами и штангой */
export function crossings(b) {
  const list = WC.json(b).parts.flatMap(p => p.boxes.map(box => ({ p, box })));
  list.sort((x, y) => x.box[0] - y.box[0]);
  list.forEach((x, i) => {
    for (let k = i + 1; k < list.length && list[k].box[0] < x.box[0] + x.box[3]; k++)
      if (x.p !== list[k].p) assert.ok(!hits(x.box, list[k].box), `${x.p.name} / ${list[k].p.name}`);
  });
}

/* Каждая полка и царга соединена с обеих сторон, у ящика две направляющие, штанга лежит между опорами */
export function supports(b) {
  const ends = q => b.joints.filter(j => j.a === q.id || j.b === q.id),
    other = (q, j) => (j.a === q.id ? j.b : j.a);
  for (const q of b.parts.filter(q => ['sn', 'sh', 'mt', 'cz', 'per', 'p2', 'cf'].includes(q.code)))
    assert.ok(new Set(ends(q).map(j => other(q, j))).size >= 2, `${q.name} ${q.box}: опора с одной стороны`);
  const run = b.joints.filter(j => j.kind === 'runner').map(j => j.b);
  for (const q of b.parts.filter(q => q.code === 'ds')) assert.ok(run.includes(q.id), 'ящик без направляющей');
  const bar = b.m.extra.find(e => e.k === 'bar').box;
  for (const x of [bar[0], bar[0] + bar[3]])
    assert.ok(
      b.parts.some(
        ({ code, box: q }) =>
          code === 'b2' &&
          (near(q[0], x) || near(q[0] + q[3], x)) &&
          q[1] < bar[1] &&
          q[1] + q[4] > bar[1] + bar[4] &&
          q[2] < bar[2] &&
          q[2] + q[5] > bar[2] + bar[5],
      ),
      'штанга без опоры',
    );
  if (b.p.doors)
    for (const q of b.parts.filter(q => q.code === 'sn'))
      for (const y of WC.HINGE.y)
        assert.ok(q.box[1] >= y + 40 || q.box[1] + 18 <= y - 40, `полка ${q.box[1]} в вырезе под петлю ${y}`);
}

/* Детали одной строки одинаковы, количества в строках и вариантах сходятся, номера идут подряд */
export function numbers(b) {
  b.rows.forEach((r, i) => {
    const list = b.parts.filter(q => q.code === r.code),
      v = b.variants.filter(v => v.n === r.n);
    assert.equal(r.n, i + 1, 'номера строк');
    assert.ok(
      list.every(q => near(q.L, r.L) && near(q.Wd, r.W) && String(q.e) === String(list[0].e) && q.n === r.n),
      'размеры в строке ' + r.name,
    );
    assert.equal(list.length, r.qty, r.name);
    assert.equal(
      v.reduce((a, x) => a + x.qty, 0),
      r.qty,
      'варианты ' + r.name,
    );
  });
  assert.equal(new Set(b.variants.map(v => v.key)).size, b.variants.length, 'ключи вариантов');
}

/* Раскрой: все детали на листах, в пределах обрезки, между ними пропил */
export function cutting(b) {
  const all = {};
  for (const k of WC.MK) {
    const { L, W } = WC.MAT[k],
      sheets = (all[k] = WC.nest(b.rows, k, 20));
    assert.equal(
      sheets.reduce((a, s) => a + s.put.length, 0),
      b.rows.filter(r => r.mat === k).reduce((a, r) => a + r.qty, 0),
      'детали на листах ' + k,
    );
    for (const { put } of sheets)
      put.forEach((a, i) => {
        assert.ok(a.x > 9.98 && a.y > 9.98 && a.x + a.w < L - 9.98 && a.y + a.h < W - 9.98, 'деталь за краем листа');
        for (const c of put.slice(i + 1))
          assert.ok(
            a.x >= c.x + c.w + 3.98 || c.x >= a.x + a.w + 3.98 || a.y >= c.y + c.h + 3.98 || c.y >= a.y + a.h + 3.98,
            'детали ближе пропила',
          );
      });
  }
  return all;
}

/* Фурнитура и нагрузка на нее есть только у тех дверей и ящиков, которые есть в шкафу */
export function fittings(b, sheets) {
  const { drawers, doors } = b.p,
    boxes = drawers[0] + drawers[1],
    list = hardware(WC.totals(b, sheets)),
    has = code => list.some(h => h[3] === code);
  assert.ok(!/NaN|undefined|^0 /m.test(list.map(h => h[1]).join('\n')), 'количество фурнитуры');
  for (const code of ['hinge', 'plate', 'handle', 'screw-15', 'screw-17']) assert.equal(has(code), !!doors, code);
  for (const code of ['rail', 'euro', 'screw-14']) assert.equal(has(code), !!boxes, code);
  assert.deepEqual(
    Verify.fittings(b, { door: 1, drawer: 10 }).map(r => [r.kind, r.qty, r.ok]),
    [...(doors ? [['door', doors, true]] : []), ...(boxes ? [['drawer', boxes, true]] : []), ['nightstand', 1, null]],
    'нагрузка на фурнитуру',
  );
}
