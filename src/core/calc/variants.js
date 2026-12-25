/* Исполнения деталей: одинаковые карты отверстий объединяются */
import { turns } from './variant-turns.js';
import { r1 } from '../../base/lib/format.js';

/* Подписи сторон чертежа: слева, справа, снизу, сверху */
function ends(q, dirs) {
  const nm = {
    y: ['низ', 'верх'],
    d: q.layer === 'tumba' || q.layer === 'panel' ? ['от шкафа', 'к шкафу'] : ['к комнате', 'вглубь'],
    x:
      q.layer === 'tumba'
        ? ['к стене', 'в комнату']
        : ['fix', 'st', 'nak', 'mt', 'sh', 'sn', 'ds', 'db'].includes(q.code)
          ? q.side
            ? ['к проходу', 'к стене']
            : ['к стене', 'к проходу']
          : ['левый край', 'правый край'],
  };
  const a = nm[q.ax[0]],
    b = nm[q.ax[1]];
  return [...(dirs[0] < 0 ? [a[1], a[0]] : a), ...(dirs[1] < 0 ? [b[1], b[0]] : b)];
}

/* Деталь q строки r добавляется в set к исполнению с такой же картой отверстий */
function addPart(set, r, q) {
  const L = r1(q.L),
    W = r1(q.Wd);
  const ops = turns(q, L, W);
  const c = ops.slice().sort((a, b) => (a.key < b.key ? -1 : 1))[0];
  if (!set[c.key])
    set[c.key] = {
      row: r,
      n: r.n,
      name: r.name,
      L,
      W,
      mat: r.mat,
      holes: ops[0].hs,
      cut: ops[0].cs,
      E: ops[0].E,
      ids: [],
      sides: new Set(),
    };
  const lb = ends(q, ops[0].dirs);
  set[c.key].lab = set[c.key].lab ? set[c.key].lab.map((x, i) => (x === lb[i] ? x : '')) : lb;
  set[c.key].ids.push(q.id);
  set[c.key].sides.add(q.side);
}

/* Отличие исполнения v с номером i от остальных исполнений vs строки r */
function tagOf(parts, r, vs, v, i) {
  const one = v.sides.size === 1;
  const more = vs.length === 2 && v.holes.length > vs[1 - i].holes.length;
  return vs.length === 1
    ? ''
    : r.code === 'kf1'
      ? more
        ? 'низ'
        : 'верх'
      : r.code === 'kf2'
        ? more
          ? 'у стены'
          : 'средние'
        : r.code === 'dp' || r.code === 'ndp'
          ? more
            ? 'перед'
            : 'зад'
          : r.code === 'ns'
            ? parts[v.ids[0]].box[2] > -100
              ? 'ближняя к шкафу'
              : 'дальняя'
            : vs.length === 2 && one && vs[0].sides.has(0) !== vs[1].sides.has(0)
              ? (v.sides.has(0) ? 'лев' : 'прав') + (r.code === 'fix' ? 'ый' : 'ая')
              : i
                ? 'зеркальная'
                : 'прямая';
}

/* Одинаковые по сверлению детали собираются в вариант: деталь можно развернуть или перевернуть, но не отразить */
export function variants(parts, rows) {
  const out = [];
  for (const r of rows) {
    const set = {};
    for (const q of parts.filter(q => q.code === r.code)) addPart(set, r, q);
    const vs = Object.values(set);
    vs.forEach((v, i) => {
      v.qty = v.ids.length;
      v.tag = tagOf(parts, r, vs, v, i);
      v.key = r.n + (vs.length > 1 ? 'абвгд'[i] : '');
      out.push(v);
    });
  }
  return out;
}
