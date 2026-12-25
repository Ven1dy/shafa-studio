/* Отверстия заднего модуля и фальшпанели */
import { T } from './constants.js';
import { WM } from '../model/index.js';

/* Модуль 2 */
export function drillBack(p, W, by, conf, anchor) {
  // модуль 2
  const t2 = by('t2')[0],
    p2 = by('p2')[0],
    [c1, c2] = by('ca'),
    front = by('cf')[0],
    bL = by('b2')[0],
    bR = by('b2')[1],
    mid = W / 2;
  for (const [q, x, o, dr] of [
    [bL, 9, 0, 1],
    [bR, W - 9, W, -1],
  ]) {
    for (const d of [690, 1020]) conf(t2, q, [x, 2100, d], 'y', -1);
    for (const d of [640, 855, 1060]) conf(q, p2, [o, 1833, d], 'x', dr);
    for (const [c, ys] of [
      [c1, [2022, 2062]],
      [c2, [1764, 1804]],
    ])
      for (const y of ys) conf(q, c, [o, y, 1111], 'x', dr);
    for (const y of [1764, 1804]) conf(q, front, [o, y, 599], 'x', dr);
  }
  WM.wallsAt(W, p.walls, T).forEach((x, i) => {
    for (const d of [690, 1000]) {
      conf(t2, by('per')[i], [x, 2100, d], 'y', -1);
      conf(p2, by('per')[i], [x, 1824, d], 'y', 1);
    }
  });
  for (const x of [300, W - 300]) {
    conf(t2, c1, [x, 2100, 1111], 'y', -1);
    conf(p2, c2, [x, 1842, 1111], 'y', -1);
  }
  for (const x of [200, mid - 250, mid + 250, W - 200]) conf(p2, front, [x, 1842, 599], 'y', -1);
  for (const x of [200, mid - 150, mid + 150, W - 200]) {
    anchor(c1, [x, 2042, 1102], 'd', 1);
    anchor(c2, [x, 1784, 1102], 'd', 1);
  }
  return mid;
}

/* Фальшпанель */
export function drillFrontFrame({ p, W, by, conf, screw, anchor, mid }) {
  // фальшпанель
  const H = p.H,
    [k1, k2] = by('kf1');
  by('kf2').forEach((r, i) => {
    for (const d of [43, 93]) {
      conf(k1, r, [r.box[0] + 9, 2100, d], 'y', 1);
      conf(k2, r, [r.box[0] + 9, H, d], 'y', -1);
    }
    if (i === 0 || i === 3) for (const y of [2220, H - 100]) anchor(r, [i ? W - 18 : 18, y, 68], 'x', i ? 1 : -1);
  });
  const f1 = by('fal1'),
    f2 = by('fal2');
  by('kf3').forEach((k, i) => {
    for (const x of [42, 332]) for (const h of [25, 75]) screw(k, f1[i], [k.box[0] + x, k.box[1] + h, 36], 'd', -1);
  });
  {
    const k = by('kf4')[0];
    for (const x of [450, mid - 60, mid + 60, W - 450])
      for (const h of [25, 75]) screw(k, f2[x > mid ? 1 : 0], [x, k.box[1] + h, 36], 'd', -1);
  }
  for (const s of [0, 1]) for (const x of [100, 300]) screw(k1, by('mt')[s], [s ? W - x : x, 2118, 60], 'y', -1);
}
