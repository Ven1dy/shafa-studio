/* Проверка своих обрезков: без них раскрой прежний, детали уложены один раз и внутри поля, резы насквозь */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { WC } from '../src/core/calc/index.js';
import { plan } from '../src/sections/shop/plan.js';
import { TRIES, countParts, report, sawSheet } from './saw.js';

const { OWN } = WC;
const many = (n, L, W, clean = false) => Array.from({ length: n }, () => ({ L, W, clean }));
const wood = { name: 'дуб', short: 'дуб', grain: true, L: 2800, W: 2070 };

/* Отпечатки раскроя (nest и nestFirst всех плит), полученные до появления обрезков. Меняются вместе с моделью или раскроем */
const PRINTS = [
  ['2eb3da2f8a9a58d8', { niche: 1500 }],
  ['fd4e9889b9a28604', { niche: 1650 }],
  ['9b66a8f9d8063d41', { niche: 1700 }],
  ['c6a68b9817190f29', { niche: 1900 }],
  ['4f15f988f01fbe64', { niche: 1650, drawers: [0, 0], walls: 3 }],
  ['9c5595ea3f77a201', { niche: 1650, drawers: [4, 1], walls: 2, doors: 0 }],
  ['eb5c7bcdcb4bd5d8', { niche: 1800 }, { B: wood }],
];
const same = [];
for (const [print, p, plates = {}] of PRINTS) {
  WC.swap(plates);
  const { rows } = WC.build(p),
    h = createHash('sha256');
  for (const k of WC.MK) {
    h.update(JSON.stringify(WC.nest(rows, k, TRIES)));
    h.update(JSON.stringify(WC.nestFirst(rows, k, TRIES)));
  }
  if (h.digest('hex').slice(0, 16) !== print) same.push(JSON.stringify(p));
}
WC.swap({});
report('без обрезков раскрой прежний', same);

/* Раскрой с обрезками, раскладок меньше, чем на странице: тест проверяет правила, а не плотность */
const FEW = 60;
const SETS = [
  many(3, 1500, 900),
  many(2, 2750, 915, true),
  many(1, 2750, 1830),
  [...many(3, 2000, 300), ...many(5, 700, 500, true), ...many(2, 1000, 1000)],
  many(3, 2800, 2070),
  many(6, 800, 400),
];
const bad = [];
let fewer = 0,
  larger = 0,
  idle = 0;
for (const plates of [{}, { B: wood }]) {
  WC.swap(plates);
  for (const niche of [1500, 1900]) {
    const { rows } = WC.build({ niche });
    for (const k of WC.MK) {
      const base = WC.nest(rows, k, FEW);
      SETS.forEach((set, n) => {
        const l = OWN.nest(rows, k, FEW, undefined, set, base),
          own = WC.ownOnes(l),
          say = t => bad.push(`ниша ${niche}, ${k}, набор ${n + 1}: ${t}`);
        if (l === base) return idle++;
        l.forEach((s, i) => {
          const m = WC.size(s, k);
          sawSheet(s, m, s.piece?.clean ? 0 : WC.TRIM).forEach(t => say(`${WC.sheetNo(s, i)}, ${t}`));
          const trim = s.piece?.clean ? 0 : WC.TRIM;
          if (
            s.put.some(q => q.x < trim || q.y < trim || q.x + q.w > m.L - trim + 0.02 || q.y + q.h > m.W - trim + 0.02)
          )
            say('деталь за полем');
          const cuts = plan(s, k);
          if (cuts.includes(null)) say('рез без заготовки в режиме распила');
          if (cuts.flatMap(c => c?.free || []).length !== s.put.filter(q => q.done).length) say('деталь не отделена');
        });
        countParts(rows, k, l).forEach(say);
        if (l.findIndex(s => s.piece) >= 0 && l.slice(l.findIndex(s => s.piece)).some(s => !s.piece))
          say('покупной лист после обрезка');
        if (own.some((s, i) => s.piece.no !== i + 1)) say('номера обрезков');
        const left = [...set];
        for (const { piece: p } of own) {
          const at = left.findIndex(q => q.L === p.L && q.W === p.W && q.clean === p.clean);
          if (at < 0) say('обрезок занят дважды');
          left.splice(at, 1);
        }
        const less = base.length - WC.bought(l).length;
        if (less < 0) say('листов стало больше');
        if (!less && OWN.lastRest(l) <= OWN.lastRest(base)) say('обрезки взяты без пользы');
        less ? fewer++ : larger++;
        if (!n && JSON.stringify(l) !== JSON.stringify(OWN.nest(rows, k, FEW, undefined, set, base)))
          say('повтор другой');
      });
    }
  }
}
WC.swap({});
assert.ok(fewer > 15 && larger > 15 && idle, 'примеры не покрывают все исходы');
report('раскрой с обрезками', bad, `листов меньше ${fewer}, остаток крупнее ${larger}, без пользы ${idle}`);

/* Размер на границе. Одна деталь 500 x 300 на листе 2800 x 2070 */
const one = [{ n: 1, cL: 500, cW: 300, qty: 1, mat: 'F' }],
  whole = WC.nest(one, 'F', TRIES),
  lay = (L, W, clean, mat = 'F') => {
    const rows = [{ ...one[0], mat }];
    return OWN.nest(rows, mat, TRIES, undefined, many(1, L, W, clean), mat === 'F' ? whole : WC.nest(rows, mat, TRIES));
  };
assert.equal(lay(519, 320, false), whole, 'мало на 1 мм с обрезкой края');
assert.equal(lay(499, 300, true), whole, 'мало на 1 мм без обрезки края');
const [exact] = lay(520, 320, false),
  [full] = lay(500, 300, true);
assert.deepEqual([exact.piece.no, exact.cuts.length, exact.put[0].done], [1, 4, 4], 'ровно по полю после обрезки');
assert.deepEqual([full.cuts.length, full.put[0].done, full.len], [0, 0, 0], 'деталь размером с обрезок');
assert.ok(lay(320, 520, false)[0].piece, 'без рисунка деталь поворачивается');
assert.ok(lay(520, 320, false, 'D')[0].piece, 'длина вдоль рисунка');
assert.ok(!lay(320, 520, false, 'D')[0].piece, 'поперек рисунка деталь не ставится');
const { rows } = WC.build({}),
  small = rows.map(r => Math.min(r.cL, r.cW)).reduce((a, b) => Math.min(a, b));
for (const k of WC.MK) {
  const base = WC.nest(rows, k, TRIES);
  assert.equal(OWN.nest(rows, k, TRIES, undefined, many(5, 2800, Math.floor(small) + 19), base), base, 'мал для ' + k);
}
report('обрезки: размер на границе', []);
