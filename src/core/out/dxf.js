/* DXF R12: LINE, CIRCLE, POLYLINE, TEXT */
import { r2 } from './units.js';

/* Инструменты чертежа. layers: имя слоя -> цвет, в порядке первого появления. pairs: коды и значения объектов */
function pen(layers, pairs) {
  const lay = (n, c) => {
      layers[n] = c;
      return n;
    },
    g = (...a) => pairs.push(...a);
  return {
    line(n, c, x1, y1, x2, y2) {
      g(0, 'LINE', 8, lay(n, c), 10, r2(x1), 20, r2(y1), 30, 0, 11, r2(x2), 21, r2(y2), 31, 0);
    },
    circle(n, c, x, y, d) {
      g(0, 'CIRCLE', 8, lay(n, c), 10, r2(x), 20, r2(y), 30, 0, 40, r2(d / 2));
    },
    poly(n, c, pts) {
      g(0, 'POLYLINE', 8, lay(n, c), 66, 1, 10, 0, 20, 0, 30, 0, 70, 1);
      for (const p of pts) g(0, 'VERTEX', 8, n, 10, r2(p[0]), 20, r2(p[1]), 30, 0);
      g(0, 'SEQEND', 8, n);
    },
    text(n, c, x, y, s, t) {
      g(0, 'TEXT', 8, lay(n, c), 10, r2(x), 20, r2(y), 30, 0, 40, s, 1, t);
    },
  };
}

/* Раздел HEADER: версия формата и габариты чертежа w x h, мм */
const header = (w, h) => [
  0,
  'SECTION',
  2,
  'HEADER',
  9,
  '$ACADVER',
  1,
  'AC1009',
  9,
  '$EXTMIN',
  10,
  0,
  20,
  0,
  30,
  0,
  9,
  '$EXTMAX',
  10,
  r2(w),
  20,
  r2(h),
  30,
  0,
  0,
  'ENDSEC',
];

/* Раздел TABLES: один тип линии и слои с цветами */
function tables(layers) {
  const N = Object.keys(layers);
  return [
    0,
    'SECTION',
    2,
    'TABLES',
    0,
    'TABLE',
    2,
    'LTYPE',
    70,
    1,
    0,
    'LTYPE',
    2,
    'CONTINUOUS',
    70,
    0,
    3,
    'Solid line',
    72,
    65,
    73,
    0,
    40,
    0,
    0,
    'ENDTAB',
    0,
    'TABLE',
    2,
    'LAYER',
    70,
    N.length,
    ...N.flatMap(n => [0, 'LAYER', 2, n, 70, 0, 62, layers[n], 6, 'CONTINUOUS']),
    0,
    'ENDTAB',
    0,
    'ENDSEC',
  ];
}

/* ---------- DXF R12: только LINE, CIRCLE, POLYLINE, TEXT, читают станки и любые CAD ---------- */
export function dxf(w, h, draw) {
  const layers = {},
    pairs = [];
  draw(pen(layers, pairs));
  const a = [...header(w, h), ...tables(layers), 0, 'SECTION', 2, 'ENTITIES', ...pairs, 0, 'ENDSEC', 0, 'EOF'];
  let s = '';
  for (let i = 0; i < a.length; i += 2) s += a[i] + '\r\n' + a[i + 1] + '\r\n';
  return s;
}
