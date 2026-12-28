/* Разборка на детали: направления и очередь */
import { cl, hash, ez } from './math.js';

/* Куда уезжает деталь при разборке. Тумба и панель стоят перед шкафом: тумба уходит дальше дверей,
   панель - вперед от полок левого модуля, иначе детали проходят друг сквозь друга (tests/pull.js) */
const PULL = {
  doors: [0, 0, 900],
  glux: [0, 0, 700],
  falsh: [0, 350, 500],
  panel: [-500, 0, 250],
  tumba: [250, 0, 1150],
};

export function pull(b, q) {
  const c = [q.box[0] + q.box[3] / 2, q.box[1] + q.box[4] / 2, -(q.box[2] + q.box[5] / 2)],
    p = (PULL[q.layer] || [0, 0, 0]).slice(),
    mid = b.W / 2,
    s = Math.sign(c[0] - mid);
  if (q.layer === 'falsh') {
    p[2] += q.mat === 'F' ? 450 : 0;
    p[0] = (c[0] - mid) * 0.3;
    p[1] += (c[1] - 2400) * 0.6;
  } else if (q.layer === 'tumba') {
    p[0] += (c[0] - 170) * 1.6;
    p[1] += (c[1] - 430) * 2.4;
    p[2] += (c[2] - 364) * 0.5;
  } else if (q.layer === 'panel') p[2] += (c[2] - 1500) * 0.15;
  else if (q.layer === 'back') {
    if (q.code === 'h2') p[2] = -1500;
    else p[0] = s * 1250;
  } else if (['drawers', 'korpus', 'shelf'].includes(q.layer)) {
    if (q.box[2] >= 590) {
      p[2] = -700 + (c[2] + 855) * 0.6;
      p[1] = (c[1] - 1850) * 1.4;
      p[0] = (c[0] - mid) * 0.25;
    } else {
      p[0] = s * (q.layer === 'drawers' ? 0 : ['shelf'].includes(q.layer) || ['mt', 'cz'].includes(q.code) ? 750 : 100);
      if (q.code === 'st') p[2] = -350;
      if (q.code === 'nak') p[2] = 350;
      if (q.layer !== 'drawers') p[1] = (c[1] - 1000) * 0.12;
      else {
        p[0] = q.code === 'df' ? -s * 160 : 0;
        if (q.code === 'ds') p[2] = (c[2] + 305) * 0.5;
      }
    }
  }
  return p;
}

/* Очередь детали при разборке: 0 уходит первой */
const LAG = {
  tumba: 0,
  doors: 0.08,
  falsh: 0.12,
  panel: 0.18,
  glux: 0.3,
  drawers: 0.5,
  back: 0.6, // раньше полок: они уходят через место задней стенки
  shelf: 0.66,
  korpus: 0.78,
};

export const lag = q => cl((LAG[q.layer] || 0) + (q.box[1] / 2700) * 0.08 + hash((q.id || 0) + 3) * 0.05);
const STG = 1.1;
export const part = (k, l) => ez(k * (1 + STG) - STG * l); // доля k разборки для детали с очередью l
