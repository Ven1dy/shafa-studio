/* Шаблоны отверстий: группы отверстий одного узла на пласти детали */

/* Узел, к которому относится вид отверстия, и наибольший шаг центров внутри группы, мм */
const NODE = {
  hc: ['cup', 40],
  hs: ['cup', 40],
  hp: ['plate', 40],
  rc: ['front', 100],
  rr: ['rear', 0],
  rb: ['drawer', 130],
  eb: ['joint', 90],
  df: ['joint', 90],
  eh: ['cam', 60],
  kt: ['conf', 90],
  sc: ['screw', 90],
  an: ['wall', 0],
};
const PAIR = 150; // шаг от штока эксцентрика до шканта в ряду полки, мм

export const nodeOf = kind => (NODE[kind] || [kind, 0])[0];

/* Соседи: один узел, малый шаг, общая линия вдоль кромки. Саморезы чашки петли смещены от ее оси, для них линия не нужна */
function linked(a, b) {
  if (nodeOf(a.kind) !== nodeOf(b.kind)) return false;
  const dx = Math.abs(a.x - b.x),
    dy = Math.abs(a.y - b.y),
    step = a.kind !== b.kind && nodeOf(a.kind) === 'joint' ? PAIR : (NODE[a.kind] || [0, 0])[1];
  return Math.hypot(dx, dy) <= step && (nodeOf(a.kind) === 'cup' || Math.min(dx, dy) < 0.05);
}

/* Вид на пласть, как на карте: ноль в левом нижнем углу, оборот перевернут слева направо */
export const onFace = (v, face) =>
  v.holes
    .map((h, i) => ({
      i,
      kind: h.kind,
      d: h.d,
      t: h.t,
      thru: !!h.thru,
      f: h.f,
      x: face === 2 ? v.L - h.u : h.u,
      y: h.v,
    }))
    .filter(h => h.f === face);

export function clusters(holes) {
  const left = holes.slice(),
    out = [];
  while (left.length) {
    const group = [left.shift()];
    for (let i = 0; i < group.length; i++)
      for (let j = left.length - 1; j >= 0; j--) if (linked(group[i], left[j])) group.push(...left.splice(j, 1));
    out.push(group);
  }
  return out;
}
