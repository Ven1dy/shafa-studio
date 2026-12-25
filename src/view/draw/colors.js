/* Цвета отверстий и подписей на чертежах */
import { MAT } from '../../core/calc/constants.js';

export const GR = {
  kt: 'conf',
  ke: 'conf',
  eb: 'mini',
  ee: 'mini',
  eh: 'mini',
  df: 'dow',
  de: 'dow',
  hc: 'hinge',
  hs: 'hinge',
  hp: 'hinge',
  rc: 'run',
  rr: 'run',
  rb: 'run',
  sc: 'scr',
  an: 'an',
};

export const col = k => `var(--k-${GR[k]})`;
const rgb = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
const bright = c => rgb(c).reduce((a, v, i) => a + v * [0.3, 0.59, 0.11][i], 0) / 255;
const isOak = k => (MAT[k].decor ? MAT[k].decor.oak : k === 'D');

/* Цвет подписи на плите */
export const ink = k => (isOak(k) || (MAT[k].decor && bright(MAT[k].decor.color) < 0.5) ? '#fff' : '#241a15');

/* Заливка: у дуба настоящая текстура, волокно вдоль длины листа */
export const fill = k => (isOak(k) ? 'url(#txD)' : `var(--${k})`);

/* Заливка карты отверстий: темный декор осветляется, чтобы читались обозначения */
export const pale = k => {
  const d = MAT[k].decor;
  if (isOak(k)) return '#c2ab9a';
  if (!d || bright(d.color) > 0.6) return `var(--${k})`;
  return `rgb(${rgb(d.color)
    .map(v => Math.round(v * 0.35 + 255 * 0.65))
    .join()})`;
};
