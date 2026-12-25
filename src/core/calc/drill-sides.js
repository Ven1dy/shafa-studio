/* Отверстия боковых модулей: полки, петли, ящики */
import { HINGE, NOTCH, RUN } from './constants.js';

/* Модули 1 и 3 */
export function drillSides({ p, W, parts, by, drill, J, conf, mini, dow, screw }) {
  for (const s of [0, 1]) {
    const X = x => (s ? W - x : x),
      sg = s ? -1 : 1,
      on = c => by(c).filter(q => q.side === s);
    const fix = on('fix')[0],
      st = on('st')[0],
      nak = on('nak')[0],
      mt = on('mt')[0],
      cz = on('cz')[0],
      door = on('door')[0],
      b2 = on('b2')[0];
    for (const q of [...on('sh'), mt]) {
      const y = q.box[1] + 9;
      const top = q === mt; // верх фасада на 2 мм ниже крышки: к фасаду крышка идет на уголках
      for (const x of [60, 340]) {
        if (!top) mini(fix, q, [X(x), y, 18], 'd', 1, 'y', -1);
        mini(st, q, [X(x), y, 572], 'd', -1, 'y', -1);
      }
      if (!top) dow(fix, q, [X(200), y, 18], 'd', 1);
      dow(st, q, [X(200), y, 572], 'd', -1);
    }
    for (const x of [40, 300]) for (const y of [40, 396, 740, 980]) screw(nak, fix, [X(x), y, 36], 'd', -1);
    // полки под полкой 1010 держатся на боковине ящиков и стойке
    for (const q of on('sn')) {
      const y = q.box[1] + 9;
      for (const [side, d, dr] of [
        [nak, 36, 1],
        [st, 572, -1],
      ]) {
        for (const x of [60, 340]) mini(side, q, [X(x), y, d], 'd', dr, 'y', -1);
        dow(side, q, [X(200), y, d], 'd', dr);
      }
    }
    for (const y of cz ? [31, 81] : []) {
      mini(nak, cz, [X(19), y, 36], 'd', 1, 'x', sg);
      mini(st, cz, [X(19), y, 572], 'd', -1, 'x', sg);
    }
    // петли
    for (const y of door ? HINGE.y : []) {
      const e = X(403),
        cx = e + sg * (HINGE.TB + 17.5);
      drill(door, [cx, y, 18], 'd', -1, 'hc');
      for (const k of [-1, 1]) {
        drill(door, [cx + sg * HINGE.sx, y + k * HINGE.sy, 18], 'd', -1, 'hs');
        drill(fix, [X(400 - HINGE.plate), y + k * HINGE.py, 18], 'd', -1, 'hp');
      }
      J('hinge', [X(400), y, 18], 'x', sg, 60, fix, door);
      if (y < 1010) nak.cutouts.push({ u: y - NOTCH.h / 2 - 6, v: s ? 0 : 400 - NOTCH.w, w: NOTCH.h, h: NOTCH.w });
    }
    // ящики
    for (let i = 0; i < p.drawers[s]; i++) {
      const D = parts.filter(q => q.move && q.move.id === 's' + s + i),
        c = 90 + 200 * i,
        y0 = 20 + 200 * i,
        F = k => D.filter(q => q.code === k);
      const [d1, d2] = F('ds').sort((a, b) => a.box[2] - b.box[2]),
        [pf, pb] = F('dp').sort((a, b) => sg * (b.box[0] - a.box[0])),
        db = F('db')[0],
        df = F('df')[0];
      for (const x of RUN.cab) {
        drill(nak, [X(382 - x), c, 36], 'd', -1, 'rc');
        drill(st, [X(382 - x), c, 572], 'd', 1, 'rc');
      }
      drill(nak, [X(382 - RUN.rear), c + RUN.rearDy, 36], 'd', -1, 'rr');
      drill(st, [X(382 - RUN.rear), c + RUN.rearDy, 572], 'd', 1, 'rr');
      for (const x of RUN.box) {
        drill(d1, [X(382 - x), c, 49], 'd', 1, 'rb');
        drill(d2, [X(382 - x), c, 559], 'd', -1, 'rb');
      }
      J('runner', [X(207), c, 36], 'd', 1, 13, nak, d1);
      J('runner', [X(207), c, 559], 'd', 1, 13, st, d2);
      for (const [q, d, dr] of [
        [d1, 49, 1],
        [d2, 559, -1],
      ]) {
        for (const h of [30, 115]) {
          conf(q, pf, [X(373), y0 + h, d], 'd', dr);
          conf(q, pb, [X(41), y0 + h, d], 'd', dr);
        }
        for (const x of [130, 290]) conf(q, db, [X(x), y0 + 9, d], 'd', dr);
      }
      for (const d of [167, 441]) {
        conf(pf, db, [X(382), y0 + 9, d], 'x', -sg);
        conf(pb, db, [X(32), y0 + 9, d], 'x', sg);
      }
      for (const d of [130, 478]) for (const h of [50, 110]) screw(pf, df, [X(364), y0 + h, d], 'x', sg);
    }
    // стойка к навесной боковине модуля 2
    for (const y of [1700, 1900, 2040]) conf(st, b2, [X(9), y, 572], 'd', 1);
  }
}
