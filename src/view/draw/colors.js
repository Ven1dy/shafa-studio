/* Цвета отверстий и подписей на чертежах */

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
export const ink = m => (m === 'D' ? '#fff' : '#241a15');

/* Заливка: у дуба настоящая текстура, волокно вдоль длины листа */
export const fill = k => (k === 'D' ? 'url(#txD)' : `var(--${k})`);
