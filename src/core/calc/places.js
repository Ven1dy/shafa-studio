/* Места хранения: проемы над полками, ящики, секции над проходом, зона штанги, ящик тумбы */
import { WM } from '../model/index.js';

const MODULE = { l: 'Левый модуль', r: 'Правый модуль' };

/* id: l и r - модуль; u0 - полка 1010 мм и выше, n0 - полки вместо ящиков, d0 - ящики, счет снизу; top-0 - секция слева.
   Полки n и u нумеруются отдельно: замена ящиков полками не меняет id верхних мест.
   low - число полок вместо ящиков в этом модуле */
function nameOf(id, low) {
  const [, side, kind, i] = /^([lr])-([und])(\d)$/.exec(id) || [];
  if (side) return `${MODULE[side]}, ${kind === 'd' ? 'ящик' : 'полка'} ${+i + 1 + (kind === 'u' ? low : 0)} снизу`;
  if (id === 'rod') return 'Штанга и пол под ней';
  if (id === 'stand') return 'Тумба, ящик';
  const top = /^top-(\d)$/.exec(id);
  return top ? `Над проходом, секция ${+top[1] + 1} слева` : `Место ${id}`;
}

const codes = (b, ...list) => b.parts.filter(q => list.includes(q.code)).sort((a, z) => a.box[1] - z.box[1]);

/* Наименьший объем, в который входят все детали ящика */
function around(parts) {
  const from = [0, 1, 2].map(i => Math.min(...parts.map(q => q.box[i])));
  return [...from, ...from.map((v, i) => Math.max(...parts.map(q => q.box[i] + q.box[i + 3])) - v)];
}

/* Проем - от верха полки до низа следующей, у последней - до крышки модуля */
function sidePlaces(b, s) {
  const mine = q => q.box[0] + q.box[3] / 2 > b.W / 2 === !!s,
    boards = codes(b, 'sn', 'sh').filter(mine),
    low = boards.filter(q => q.code === 'sn').length,
    lid = codes(b, 'mt').find(mine).box[1];
  return boards.map((q, i) => {
    const [x, y, d, w, h, depth] = q.box,
      id = `${'lr'[s]}-${i < low ? 'n' + i : 'u' + (i - low)}`,
      top = i + 1 < boards.length ? boards[i + 1].box[1] : lid;
    return { id, kind: 'shelf', side: s, name: nameOf(id, low), box: [x, y + h, d, w, top - y - h, depth] };
  });
}

/* Ящики модулей и тумбы: move такой же, как у деталей, поэтому объем выезжает вместе с ящиком */
function drawers(b) {
  const by = {};
  for (const q of b.parts) if (q.move && q.move.t === 'drawer') (by[q.move.id] ??= []).push(q);
  return Object.entries(by).map(([key, parts]) => {
    const stand = key === 'n',
      id = stand ? 'stand' : `${'lr'[key[1]]}-d${key[2]}`;
    return {
      id,
      kind: stand ? 'stand' : 'drawer',
      side: stand ? null : +key[1],
      name: nameOf(id, 0),
      box: around(parts),
      move: parts[0].move,
    };
  });
}

/* Задняя зона: секции на длинной полке и штанга под ней, глубина до царг у стены */
function backPlaces(b) {
  const [x, y, d, w, h] = codes(b, 'p2')[0].box,
    depth = codes(b, 'ca')[0].box[2] - d,
    lid = codes(b, 't2')[0].box[1],
    walls = codes(b, 'per')
      .map(q => q.box)
      .sort((a, z) => a[0] - z[0]),
    from = [x, ...walls.map(q => q[0] + q[3])],
    to = [...walls.map(q => q[0]), x + w],
    rib = codes(b, 'cf')[0].box[1];
  return [
    ...from.map((left, i) => ({
      id: 'top-' + i,
      kind: 'top',
      side: null,
      name: walls.length ? nameOf('top-' + i) : 'Над проходом, вся полка',
      box: [left, y + h, d, to[i] - left, lid - y - h, depth],
    })),
    { id: 'rod', kind: 'rod', side: null, name: nameOf('rod'), box: [x, 0, d, w, rib, depth] },
  ];
}

/* Все места шкафа. box - объем в мм, как у детали; move есть только у ящиков */
export const places = b => [...sidePlaces(b, 0), ...sidePlaces(b, 1), ...backPlaces(b), ...drawers(b)];

/* Название места, в том числе такого, которого при этом составе нет */
export function placeName(b, id) {
  const now = places(b).find(p => p.id === id);
  if (now) return now.name;
  // номер полки мог перейти к другой, поэтому такие полки названы по прежнему положению
  const low = /^([lr])-n(\d)$/.exec(id);
  if (low) return `${MODULE[low[1]]}, полка ${+low[2] + 1} вместо ящиков`;
  const side = 'lr'.indexOf(id[0]);
  return nameOf(id, side < 0 ? 0 : WM.LOW[b.p.drawers[side]].length);
}
