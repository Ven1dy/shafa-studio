/* Выгрузка model.json */
import { boxes } from './boxes.js';
import { r1 } from '../../base/lib/format.js';

/* model.json: начало в левом заднем нижнем углу ниши, x вправо, y вверх, z к комнате. Двери и ящики закрыты. */
export const DEEP = 1123; // глубина ниши: корпус 1120 и задняя стенка 3

export function json(b) {
  const bx = c => [r1(c[0] + 1), r1(c[1]), r1(DEEP - c[2] - c[5]), r1(c[3]), r1(c[4]), r1(c[5])],
    n = {},
    tot = {},
    all = [...b.parts, ...b.m.extra.filter(e => ['handle', 'leg', 'bar'].includes(e.k))];
  const code = q => q.code || q.k,
    side = q => (q.box[0] + q.box[3] / 2 > b.W / 2 ? 'справа' : 'слева');
  all.forEach(q => (tot[code(q)] = (tot[code(q)] || 0) + 1));
  const X = { handle: 'Ручка LENTIS', leg: 'Опора 6 мм', bar: 'Штанга' };
  const open = m =>
    !m
      ? null
      : m.t === 'door'
        ? { type: 'hinge', side: m.dir > 0 ? 'left' : 'right' }
        : { type: 'slide', dir: [m.dir, 0, 0] };
  return {
    units: 'mm',
    parts: all.map(q => {
      const c = code(q),
        k = (n[c] = (n[c] || 0) + 1),
        dr = q.move && /^s\d/.test(q.move.id) ? `, ящик ${+q.move.id[2] + 1}` : '',
        mid = Math.abs(q.box[0] + q.box[3] / 2 - b.W / 2) < 1,
        tag =
          tot[c] === 1
            ? ''
            : mid || ['panel', 'tumba'].includes(q.layer)
              ? ` ${k}`
              : ` ${side(q)}${dr || (tot[c] > 2 ? ` ${k}` : '')}`;
      return {
        id: `${c}-${k}`,
        name: (q.name || X[q.k]) + tag,
        material: !q.mat ? 'metal' : q.mat === 'H' ? 'hdf3' : 'ldsp18',
        boxes: boxes(q).map(bx),
        open: open(q.move),
      };
    }),
  };
}
