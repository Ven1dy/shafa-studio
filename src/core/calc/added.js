/* Детали, которых нет на чертеже: нижние царги, задние стенки, царга под длинной полкой */
import { T } from './constants.js';

const RIB = 80; // высота царги под длинной полкой, прогиб с ней считает verify/shelves.js

/* Добавляются после деталей чертежа, поэтому номера остальных строк деталировки не меняются */
export function addParts(W, parts) {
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
    add('cz', 'Царга нижняя модуля', 'B', 'dy', 'A0,A0,,', [s ? W - 28 : 10, 6, 36, T, 100, 536], {
      note: 'добавлена: связывает низ стойки, на чертеже нет',
    });
    add('h1', 'Задняя стенка модуля', 'H', 'yd', ',,,', [s ? W - 10 : 7, 1010, 19, 3, 1070, 552], {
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
}
