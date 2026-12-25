/* Каталог плит на замену: поиск декора и запись выбора в параметрах проекта */
import { WC } from '../../../core/calc/index.js';
import { EDGES } from './decor-edges.js';
import { SOLID } from './decor-solid.js';
import { WOOD } from './decor-wood.js';
import { priceOf } from './prices.js';

const plate =
  grain =>
  ([id, name, short, size, art, p, url, color, o]) => ({
    id,
    name: `ЛДСП ${name} 18 мм`,
    short,
    ...size,
    grain,
    art,
    p,
    url,
    color,
    edge: EDGES[id],
    ...o,
  });

/* Исходные плиты проекта: их можно взять и для других деталей. home - материал, для которого плита исходная */
const own = (id, home, color, o) => {
  const { name, short, grain, L, W } = WC.HOME[home],
    { p, url, also, art } = priceOf('mat-' + home, '');
  return {
    id,
    home,
    name,
    short,
    grain,
    L,
    W,
    color,
    art,
    p,
    url,
    also,
    edge: EDGES[id],
    ...o,
  };
};

export const DECORS = [
  own('1301', 'F', '#ecddc8'),
  own('swant', 'B', '#707070'),
  ...SOLID.map(plate(false)),
  ...WOOD.map(plate(true)),
  own('k537', 'D', '#5a4238', { oak: true }),
];

export const decor = id => DECORS.find(d => d.id === id);

/* Декор по цвету примерки: цвета в каталоге не повторяются */
export const decorOf = t => t && (t.oak ? decor('k537') : DECORS.find(d => d.color === t.color));

/* Замены в параметрах проекта и в Store: "F.w908-B.k003", пустая строка - исходные материалы */
export const unpackM = s => {
  const o = {};
  for (const x of String(s || '').split('-')) {
    const [k, id] = x.split('.'),
      d = WC.TONED[k] && decor(id);
    if (d && d.home !== k) o[k] = d;
  }
  return o;
};

export const packM = o =>
  Object.keys(WC.TONED)
    .filter(k => o[k])
    .map(k => `${k}.${o[k].id}`)
    .join('-');
