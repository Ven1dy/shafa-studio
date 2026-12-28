/* Проверка разборки: тумба, стеновая панель и задние стенки не проходят сквозь другие детали. Код выхода 1, если есть ошибки */
import assert from 'node:assert/strict';
import { lag, part, pull } from '../src/base/fx/pull.js';
import { WC } from '../src/core/calc/index.js';

const TOUCH = 0.5; // доля толщины более тонкой детали: меньше - соседние детали задели друг друга в начале движения
const STEPS = 50;
const OUTER = ['panel', 'tumba', 'back'];

/* Коробка детали при доле разборки n, поворот в пути не учитывается. Ось вглубь ниши направлена против z */
const boxAt = (q, p, k) => [q.box[0] + p[0] * k, q.box[1] + p[1] * k, q.box[2] - p[2] * k, ...q.box.slice(3)];

/* Глубина пересечения коробок, мм */
const depth = (a, z) =>
  Math.min(...[0, 1, 2].map(i => Math.min(a[i] + a[i + 3], z[i] + z[i + 3]) - Math.max(a[i], z[i])));

function check(p, even) {
  const b = WC.build(p),
    items = b.parts.map(q => ({ q, p: pull(b, q), l: lag(q) }));
  for (let i = 0; i <= STEPS; i++) {
    const n = i / STEPS,
      now = items.map(({ q, p, l }) => ({ q, box: boxAt(q, p, even ? n : part(n, l)) }));
    for (const a of now.filter(x => OUTER.includes(x.q.layer)))
      for (const z of now) {
        if (z.q.layer === a.q.layer) continue;
        const mm = depth(a.box, z.box),
          thin = Math.min(...a.q.box.slice(3), ...z.q.box.slice(3));
        assert.ok(
          mm < TOUCH * thin,
          `${a.q.name} и ${z.q.name}: ${Math.round(mm)} мм, разборка ${n}, ${JSON.stringify(p)}`,
        );
      }
  }
}

// even - снимок альбома: все детали расходятся одновременно, без очереди
for (const niche of [1500, 1650, 1900])
  for (const drawers of [
    [5, 5],
    [0, 0],
    [3, 1],
  ])
    for (const doors of [0, 2]) for (const even of [false, true]) check({ niche, drawers, doors }, even);
console.log('Разборка: тумба, панель и задние стенки не проходят сквозь детали');
