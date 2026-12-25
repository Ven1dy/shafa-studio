/* Детали, которых нет на чертеже: нижние царги, задние стенки, царга под длинной полкой, полки под полкой 1010 */
import { T } from './constants.js';
import { WM } from '../model/index.js';

const RIB = 80; // высота царги под длинной полкой, прогиб с ней считает verify/shelves.js

/* Добавляются после деталей чертежа, поэтому номера остальных строк деталировки не меняются */
export function addParts(p, W, parts) {
  const low = p.drawers.map(n => WM.LOW[n]),
    // торец полки 1010 делят верхняя и нижняя задние стенки
    back = low.some(l => l.length) ? 1019 : 1010;
  const add = (code, name, mat, ax, e, box, o) => {
    const dim = { x: box[3], y: box[4], d: box[5] };
    parts.push(
      Object.assign(
        {
          code,
          name,
          mat,
          L: dim[ax[0]],
          Wd: dim[ax[1]],
          ax,
          e: e.split(','),
          box,
          layer: 'korpus',
          note: '',
          holes: [],
          cutouts: [],
          extra: true,
        },
        o,
      ),
    );
  };
  for (const s of [0, 1]) {
    // без ящиков низ стойки связывает нижняя полка
    if (p.drawers[s])
      add('cz', 'Царга нижняя модуля', 'B', 'dy', 'A0,A0,,', [s ? W - 28 : 10, 6, 36, T, 100, 536], {
        note: 'добавлена: связывает низ стойки, на чертеже нет',
      });
    add('h1', 'Задняя стенка модуля', 'H', 'yd', ',,,', [s ? W - 10 : 7, back, 19, 3, 2080 - back, 552], {
      layer: 'back',
      note: 'скобами к торцам полок',
    });
  }
  add('h2', 'Задняя стенка модуля 2', 'H', 'xy', ',,,', [2, 1626, 1120, W - 4, 472, 3], {
    layer: 'back',
    note: 'скобами к полке, крышке, боковинам и царгам',
  });
  const [x, y, d, w] = parts.find(q => q.code === 'p2').box;
  add('cf', 'Царга под полкой модуля 2', 'B', 'xy', 'A2,A0,,', [x, y - RIB, d, w, RIB, T], {
    note: 'добавлена: держит переднюю кромку полки, на чертеже нет; 2 мм - низ',
  });
  addLow(W, low, add);
}

/* Полки между боковиной ящиков и стойкой, на месте убранных ящиков, и задняя стенка за ними */
function addLow(W, low, add) {
  const size = [];
  low.forEach((l, s) => {
    for (const y of l)
      add('sn', 'Полка нижняя модуля', 'B', 'dx', 'A2,A0,A0,A0', [s ? W - 400 : 10, y, 36, 390, T, 536], {
        layer: 'shelf',
        note: 'вместо ящиков; короче на 10 мм для проветривания; 2 мм - к проходу',
      });
    if (!l.length) return;
    const h = 1018 - l[0];
    if (!size.includes(h)) size.push(h);
    // стенки разной высоты - разные строки деталировки
    add(
      'h' + (3 + size.indexOf(h)),
      'Задняя стенка нижних полок',
      'H',
      'yd',
      ',,,',
      [s ? W - 10 : 7, l[0], 37, 3, h, 534],
      {
        layer: 'back',
        note: 'скобами к торцам полок',
      },
    );
  });
}
