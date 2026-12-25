/* Расчет: детали, строки, отверстия, вырезы, проверка */
import { checkHoles } from './checks.js';
import { T } from './constants.js';
import { drillBack, drillFrontFrame } from './drill-center.js';
import { drillNightstand } from './drill-nightstand.js';
import { drillSides } from './drill-sides.js';
import { makeDrill } from './drill.js';
import { listRows } from './rows.js';
import { variants } from './variants.js';
import { WM } from '../model/index.js';

export function build(p) {
  p = Object.assign({ niche: 1650, H: 2697, P: 694, S: [WM.SH0, WM.SH0] }, p);
  const W = p.niche - 2,
    m = WM.build({ W, Wb: W, H: p.H, P: p.P, S: p.S }),
    parts = m.parts.map(q => Object.assign({}, q, { box: q.box.slice(), holes: [], cutouts: [] }));
  const by = c => parts.filter(q => q.code === c);
  const sideOf = q => (q.box[0] + q.box[3] / 2 > W / 2 ? 1 : 0);

  // фасады ящиков: лицо петли доходит до d = 18 + 23 = 41, фасад начинаем с 45
  for (const q of by('df')) {
    q.box[2] = 45;
    q.box[5] = 525;
    q.L = 525;
    q.note = 'на 7 мм уже чертежа: место под петлю двери';
  }
  for (const q of by('nak')) q.note = '2 выреза 75 x 80 мм под петли; 2 мм - к проходу';
  const add = (code, name, mat, ax, e, box, o) => {
    const dim = { x: box[3], y: box[4], d: box[5] };
    const q = Object.assign(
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
    );
    parts.push(q);
    return q;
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

  const rows = listRows(parts, sideOf);

  const { joints, errs, drill, J, conf, mini, dow, screw, anchor } = makeDrill();

  drillSides({ W, parts, by, drill, J, conf, mini, dow, screw });
  const mid = drillBack(W, by, conf, anchor);
  drillFrontFrame({ p, W, by, conf, screw, anchor, mid });
  drillNightstand({ by, J, conf, mini, dow, screw, anchor });

  checkHoles(parts, errs);

  return { p, W, parts, rows, joints, errs, LP: m.LP, m, variants: variants(parts, rows) };
}
