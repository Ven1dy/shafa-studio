/* Проверка бумажных шаблонов: координаты читаются из рисунка SVG и списка мест, переводятся на карту детали и сравниваются с расчетом */
import assert from 'node:assert/strict';
import { WC } from '../src/core/calc/index.js';
import { Stencil } from '../src/core/stencil/index.js';
import { drawing, ruler } from '../src/sections/portal/stencil/drawing.js';
import { sheets } from '../src/sections/portal/stencil/page.js';

const EPS = 0.05;
const near = (a, b) => Math.abs(a - b) <= EPS + 1e-9;
const num = s => +s.replace(',', '.');

/* Рисунок: круги с подписями и две линии привязки. Кромка А лежит внизу или стоит справа */
function read(svg) {
  const lines = [...svg.matchAll(/<path class="([ka])" d="M([\d.]+) ([\d.]+)L([\d.]+) ([\d.]+)"/g)].map(m => ({
      edge: m[1] === 'k',
      x: +m[2],
      y: +m[3],
      up: m[2] === m[4],
    })),
    v = lines.find(l => l.up),
    h = lines.find(l => !l.up),
    [, w, tall] = /width="([\d.]+)mm" height="([\d.]+)mm"/.exec(svg),
    corner = v.edge && h.edge,
    // у угла кромка А подписана на самом рисунке
    turned = corner ? /rotate\(-90\)" text-anchor="middle">кромка А/.test(svg) : v.edge,
    notes = [...svg.matchAll(/>Ø([\d,]+) (насквозь|x [\d,]+)</g)];
  assert.ok(svg.includes(`viewBox="0 0 ${w} ${tall}"`), 'единица viewBox не равна миллиметру');
  const holes = [...svg.matchAll(/<circle class="o" cx="([\d.]+)" cy="([\d.]+)" r="([\d.]+)"/g)].map((m, i) => {
    const right = +m[1] - v.x,
      up = h.y - m[2],
      r = +m[3];
    assert.ok(+m[1] >= r && +m[1] + r <= +w && +m[2] >= r && +m[2] + r <= +tall, 'контур выходит за бумагу');
    assert.equal(num(notes[i][1]), r * 2, 'подпись диаметра');
    return { d: r * 2, t: notes[i][2], a: turned ? up : right, n: turned ? -right : up };
  });
  return { w: +w, h: +tall, corner, holes };
}

/* Точка карты: at - место линии разметки от левого или нижнего края, а внутрь от кромки - n */
const MAP = {
  bottom: (v, at, h) => [at + h.a, h.n],
  top: (v, at, h) => [at - h.a, v.W - h.n],
  right: (v, at, h) => [v.L - h.n, at + h.a],
  left: (v, at, h) => [h.n, at - h.a],
};
const CORNER = { bottom: () => 0, right: () => 0, top: v => v.L, left: v => v.W };

/* Отметка на кромке не должна попасть в вырез: с одной стороны от нее кромка шаблону нужна целиком */
function onCutout(v, side, at) {
  return v.cut.some(c => side === (c.v < 1 ? 'bottom' : 'top') && at > c.u - 5 && at < c.u + c.w + 5);
}

function check(p) {
  const b = WC.build(p),
    { list, left, ends } = Stencil.build(b),
    seen = new Map(b.variants.map(v => [v, new Set()]));
  for (const t of list) {
    const art = read(drawing(t));
    assert.ok(art.w <= 190 && art.h <= 277, `шаблон ${t.id}: ${art.w} x ${art.h}`);
    assert.ok(art.w <= 86 || art.h <= 262, `шаблон ${t.id} закрывает контрольный отрезок`);
    assert.equal(art.holes.length, t.holes.length);
    assert.equal(art.corner, t.corner);
    for (const u of t.uses)
      for (const at of t.corner ? [CORNER[u.side](u.v)] : u.at) {
        if (!t.corner) assert.ok(!onCutout(u.v, u.side, at), `№${u.v.key}: у отметки ${at} вырез`);
        for (const h of art.holes) {
          const [x, y] = MAP[u.side](u.v, at, h),
            i = u.v.holes.findIndex(
              q =>
                q.f === u.face &&
                near(u.face === 2 ? u.v.L - q.u : q.u, x) &&
                near(q.v, y) &&
                q.d === h.d &&
                (q.thru ? 'насквозь' : 'x ' + String(q.t).replace('.', ',')) === h.t,
            );
          assert.ok(i >= 0, `шаблон ${t.id}, №${u.v.key}: лишний центр ${x} ; ${y}`);
          seen.get(u.v).add(i);
        }
      }
    const pages = sheets(t);
    for (const u of t.uses) assert.ok(pages.join('').includes(`№${u.v.key} `), 'деталь не названа на листе');
  }
  for (const g of left) for (const h of g.holes) seen.get(g.v).add(h.i);
  for (const [v, set] of seen)
    v.holes.forEach((h, i) => assert.ok(!h.f || set.has(i), `№${v.key}: отверстие ${h.u} ; ${h.v} без шаблона`));
  assert.equal(
    ends,
    b.parts.reduce((a, q) => a + q.holes.filter(h => !h.f).length, 0),
  );
  assert.equal(new Set(list.map(t => t.key)).size, list.length, 'одинаковые шаблоны');
  for (const t of list) if (t.mirror) assert.equal(list[t.mirror - 1].mirror, t.id, 'зеркальная пара');
  return { b, list, left };
}

const HIGH = [1200, 1500, 1660, 1860];
for (const p of [
  { niche: 1600 },
  { niche: 1650 },
  { niche: 1700 },
  { drawers: [0, 0], walls: 3 },
  { drawers: [4, 1], walls: 2, doors: 0 },
  { niche: 1500, drawers: [0, 0], walls: 0, doors: 0 },
  { niche: 1900, drawers: [2, 3], S: [HIGH, HIGH.slice(1)] },
]) {
  const { list, left } = check(p);
  assert.ok(list.length <= 40, `шаблонов ${list.length}`);
  console.log(
    `верно  шаблоны ${JSON.stringify(p)}: ${list.length}, мест ${list.reduce((a, t) => a + t.places, 0)}, без шаблона групп ${left.length}`,
  );
}

/* Все сочетания числа ящиков и перегородок */
for (let left = 0; left <= 5; left++)
  for (let right = 0; right <= left; right++) check({ drawers: [left, right], walls: (left + right) % 4 });

/* Оборот: та же группа с другой стороны детали отсчитывается от перевернутой карты */
const base = WC.build({}),
  door = base.variants.find(v => v.holes.some(h => h.kind === 'hc')),
  back = { ...door, holes: door.holes.map(h => ({ ...h, f: 2 })) },
  [cup] = Stencil.build({ variants: [back] }).list;
assert.equal(cup.uses[0].face, 2);
assert.deepEqual(
  cup.uses[0].at,
  door.holes
    .filter(h => h.kind === 'hc')
    .map(h => WC.r1(door.L - h.u))
    .sort((a, c) => a - c),
);

/* Группа, которая не помещается на А4, остается в списке без шаблона */
const far = {
    ...door,
    L: 2000,
    W: 2000,
    cut: [],
    holes: [{ kind: 'an', d: 8, t: 18, thru: true, f: 1, u: 1000, v: 1000 }],
  },
  none = Stencil.build({ variants: [far] });
assert.deepEqual([none.list.length, none.left.length], [0, 1]);

for (const v of [false, true]) {
  const m = /class="m" d="M([\d.]+) ([\d.]+)L([\d.]+) ([\d.]+)"/.exec(ruler(v)).slice(1).map(Number);
  assert.equal(Math.hypot(m[2] - m[0], m[3] - m[1]), 100, 'контрольный отрезок');
}
