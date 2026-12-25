/* Исполнения деталей: одинаковые карты отверстий объединяются */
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

/* Одинаковые по сверлению детали собираются в вариант: деталь можно развернуть или перевернуть, но не отразить */
export function variants(parts, rows) {
  const out = [];
  for (const r of rows) {
    const set = {};
    for (const q of parts.filter(q => q.code === r.code)) {
      const L = r1(q.L),
        W = r1(q.Wd),
        S = { u0: 'u1', u1: 'u0' },
        V = { v0: 'v1', v1: 'v0' };
      const ops = [
        [0, 0, 0],
        [1, 1, 0],
        [0, 1, 1],
        [1, 0, 1],
      ]
        .map(([fu, fv, ff]) => {
          const hs = q.holes.map(h =>
            Object.assign({}, h, {
              u: r1(fu ? L - h.u : h.u),
              v: r1(fv ? W - h.v : h.v),
              f: h.f && ff ? 3 - h.f : h.f,
              side: h.side && ((fu && S[h.side]) || (fv && V[h.side]) || h.side),
            }),
          );
          hs.forEach(h => {
            if (h.thru) h.f = 1;
          });
          const cs = q.cutouts
            .map(c => Object.assign({}, c, { u: r1(fu ? L - c.u - c.w : c.u), v: r1(fv ? W - c.v - c.h : c.v) }))
            .sort((a, b) => a.u - b.u);
          const dirs = [fu ? -1 : 1, fv ? -1 : 1];
          const e = [q.e0 ? q.e[1] : q.e[0], q.e0 ? q.e[0] : q.e[1], q.e[2], q.e[3]]; // v0, v1, u0, u1
          const E = [fv ? e[1] : e[0], fv ? e[0] : e[1], fu ? e[3] : e[2], fu ? e[2] : e[3]];
          hs.sort(
            (a, b) =>
              a.f - b.f ||
              (a.side || '').localeCompare(b.side || '') ||
              a.u - b.u ||
              a.v - b.v ||
              a.kind.localeCompare(b.kind),
          );
          return {
            hs,
            cs,
            E,
            dirs,
            key: JSON.stringify([hs.map(h => [h.kind, h.f, h.side, h.u, h.v]), cs, E]),
            one: hs.filter(h => h.f === 1).length,
          };
        })
        .sort((a, b) => b.one - a.one || (a.key < b.key ? -1 : 1));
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
    const vs = Object.values(set);
    vs.forEach((v, i) => {
      v.qty = v.ids.length;
      const one = v.sides.size === 1;
      const more = vs.length === 2 && v.holes.length > vs[1 - i].holes.length;
      v.tag =
        vs.length === 1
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
      v.key = r.n + (vs.length > 1 ? 'абвгд'[i] : '');
      out.push(v);
    });
  }
  return out;
}
