/* Свет в комнате по высоте солнца: доля вечера, оттенок неба, сила, цвет и направление прямых лучей */
import { sunAt } from './position.js';

/* Высота солнца в градусах: доля вечера, оттенок рассеянного света. Днем оттенок 1, 1, 1: цвета плит как в исходном виде */
const SKY = [
  [-8, 1, 1, 1, 1],
  [-4, 0.7, 0.86, 0.93, 1.06],
  [0, 0.3, 0.98, 0.91, 0.85],
  [5, 0, 1, 0.96, 0.91],
  [14, 0, 1, 1, 1],
];
/* Высота солнца в градусах: сила прямых лучей, их цвет */
const RAYS = [
  [0, 0, 1, 0.5, 0.24],
  [4, 0.55, 1, 0.66, 0.4],
  [12, 0.9, 1, 0.84, 0.66],
  [30, 1, 1, 0.94, 0.86],
  [60, 1, 1, 0.97, 0.93],
];

/* Значения таблицы между строками, за краями - крайняя строка */
function between(table, x) {
  const i = table.findIndex(row => row[0] >= x);
  if (i < 0) return table[table.length - 1].slice(1);
  if (!i) return table[0].slice(1);
  const a = table[i - 1],
    b = table[i],
    k = (x - a[0]) / (b[0] - a[0]);
  return a.slice(1).map((v, n) => v + (b[n + 1] - v) * k);
}

/* side - номер стороны света, куда смотрит окно. Оси сцены: окно на стене z > 0, его правая сторона из комнаты - минус x */
export function lightAt(day, minutes, side) {
  const { alt, az } = sunAt(day, minutes),
    turn = az - (side * Math.PI) / 4,
    dir = [-Math.sin(turn) * Math.cos(alt), Math.sin(alt), Math.cos(turn) * Math.cos(alt)],
    deg = (alt * 180) / Math.PI,
    [eve, ...sky] = between(SKY, deg),
    [power, ...rays] = between(RAYS, deg),
    // лучи почти вдоль стекла в комнату не проходят
    front = Math.max(0, Math.min(1, (dir[2] - 0.12) / 0.2));
  return { alt, eve, sky, beam: power * front, rays, dir };
}
