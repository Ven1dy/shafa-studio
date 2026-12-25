/* Строка закупки для плиты и кромки: своя запись в Store и своя цена у каждого декора */
import { WC } from '../../../core/calc/index.js';
import { filePrice, fileSource } from './price-file.js';
import { priceOf } from './prices.js';

const num = v => String(v).replace('.', ',');
const owner = e => Object.keys(WC.TONED).find(k => WC.TONED[k].includes(e));

const art = x => (x.art ? `артикул ${x.art}` : 'артикул не найден');

/* Цена из файла прайса по артикулу важнее цены каталога */
function cost(x, as, also) {
  const p = x.art && filePrice(x.art);
  return p ? { p, file: true, as: 'из файла прайса: ' + as, art: x.art } : { p: x.p, url: x.url, as, also, art: x.art };
}

const plateFrom = d => cost(d, [d.note, art(d)].filter(Boolean).join(', '), d.also);

function edgeFrom(d, e) {
  if (!d.edge) return undefined;
  const t = WC.EDGE[e].t,
    side = t >= 2 ? 'thick' : 'thin';
  if (d.edge.like) return priceOf(d.edge.like[side], '');
  const x = d.edge[side];
  if (!x) return undefined;
  const gap = Math.round((x.t - t) * 10) / 10,
    odd = gap ? `: ${gap > 0 ? 'толще' : 'тоньше'} на ${num(Math.abs(gap))} мм, пильный размер изменится` : '';
  return cost(x, `аналог ${x.name}, ${art(x)}${odd}`, x.also);
}

/* Название, под которым позиция записана в смете: по нему хранится цена из файла */
function nameOf(kind, key, d) {
  if (kind === 'mat') return (d || WC.HOME[key]).name;
  return WC.MAT[owner(key)].decor === d ? WC.EDGE[key].name : d ? '' : WC.HOME_EDGE[key].name;
}

/* id: "mat-F" или "edge-P2". d - декор или undefined для исходного материала */
export function decorRow(id, d) {
  const [kind, key] = id.split('-'),
    file = fileSource(nameOf(kind, key, d));
  if (!d) return { id, from: file || priceOf(id, '') };
  return { id: `${id}-${d.id}`, from: file || (kind === 'mat' ? plateFrom(d) : edgeFrom(d, key)) };
}

const decorOf = id => {
  const [kind, key] = id.split('-'),
    k = kind === 'mat' ? key : kind === 'edge' ? owner(key) : '';
  return k && WC.MAT[k].decor;
};

/* Строка сметы: цена из файла, затем цена декора, взятого в проект, затем цена из справочника */
export function priced(x) {
  const d = decorOf(x.id);
  return d ? { ...x, ...decorRow(x.id, d) } : { ...x, from: fileSource(x.n) || priceOf(x.id, x.n) };
}

/* Позиция Kronas для плиты или кромки проекта: артикул и отличие от проекта */
export function supplier(id) {
  const d = decorOf(id),
    from = d ? (id.startsWith('mat') ? plateFrom(d) : edgeFrom(d, id.split('-')[1])) : priceOf(id, '');
  return { as: (from?.as || '').replace('из файла прайса: ', ''), no: from?.art || '' };
}
