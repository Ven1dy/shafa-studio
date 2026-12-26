/* Шаблоны отверстий: список шаблонов проекта с деталями и местами */
import { choose } from './choose.js';
import { clusters, nodeOf, onFace } from './clusters.js';
import { mirrorKey, SIDES } from './frames.js';
import { paper } from './paper.js';

const NAME = {
  cup: 'Петля: чашка и саморезы',
  plate: 'Планка петли',
  front: 'Направляющая на корпусе, передние отверстия',
  rear: 'Направляющая на корпусе, заднее отверстие',
  drawer: 'Направляющая на ящике',
  joint: 'Стяжка и шкант',
  cam: 'Корпус эксцентрика',
  conf: 'Конфирмат, проход',
  screw: 'Саморез, проход',
  wall: 'Крепление к стене',
};
const ORDER = Object.keys(NAME);

function title(t) {
  const node = nodeOf(t.holes[0].kind),
    kinds = new Set(t.holes.map(h => h.kind));
  if (node !== 'joint' || kinds.size > 1) return NAME[node] || t.holes[0].kind;
  return kinds.has('eb') ? 'Шток эксцентрика' : 'Шкант в пласти';
}

/* Подписи сторон чертежа v.lab относятся к лицу: на обороте левая и правая меняются местами */
const LAB = { left: 0, right: 1, bottom: 2, top: 3 };
const label = (v, face, side) =>
  v.lab[LAB[face === 2 && side === 'left' ? 'right' : face === 2 && side === 'right' ? 'left' : side]];

/* Общая подпись кромки, если она одна для всех мест: печатается прямо у линии */
const common = (uses, k) => (uses.every(u => u[k] === uses[0][k]) ? uses[0][k] : '');

export function stencils(b) {
  const groups = b.variants.flatMap(v =>
      [1, 2].flatMap(face => clusters(onFace(v, face)).map(group => ({ v, face, group }))),
    ),
    map = new Map(),
    left = [];
  for (const g of choose(groups)) {
    if (!g.uses.length) left.push({ v: g.v, face: g.face, holes: g.group });
    for (const u of g.uses) {
      if (!map.has(u.key)) map.set(u.key, { key: u.key, corner: u.corner, holes: u.holes, common: [], uses: [] });
      if (u.common?.length) map.get(u.key).common = u.common;
      const { uses } = map.get(u.key),
        old = uses.find(x => x.v === g.v && x.face === g.face && x.side === u.side && !u.corner);
      if (old) old.at.push(u.at);
      else
        uses.push({
          v: g.v,
          face: g.face,
          side: u.side,
          edge: label(g.v, g.face, u.side),
          side2: u.corner ? SIDES[u.side].next : '',
          edge2: u.corner ? label(g.v, g.face, SIDES[u.side].next) : '',
          at: u.corner ? [] : [u.at],
        });
    }
  }
  const list = [...map.values()]
    .map(t => ({ ...t, node: nodeOf(t.holes[0].kind), title: title(t), paper: paper(t) }))
    .sort((a, c) => ORDER.indexOf(a.node) - ORDER.indexOf(c.node));
  list.forEach((t, i) => {
    t.id = i + 1;
    t.uses.forEach(u => u.at.sort((x, y) => x - y));
    t.places = t.uses.reduce((s, u) => s + u.v.qty * (t.corner ? 1 : u.at.length), 0);
    t.pcs = [...new Set(t.uses.map(u => u.v))].reduce((s, v) => s + v.qty, 0);
    t.edge = common(t.uses, 'edge');
    t.edge2 = common(t.uses, 'edge2');
  });
  // зеркальная группа печатается отдельным шаблоном: на обороте бумаги центров не видно
  for (const t of list) t.mirror = list.find(x => x !== t && x.key === mirrorKey(t))?.id || 0;
  const ends = b.variants.reduce((s, v) => s + v.qty * v.holes.filter(h => !h.f).length, 0);
  return { list, left, ends };
}
