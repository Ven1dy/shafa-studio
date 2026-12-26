/* Строка закупки для плиты и кромки: своя запись в Store и своя цена у каждого декора */
import { WC } from '../../../core/calc/index.js';
import { keyOfEdge, keyOfPlate, keyOfRow, pastKeys } from '../catalog/goods.js';
import { rateOf } from '../catalog/rates.js';
import { filePrice, fileSource } from './price-file.js';
import { priceOf } from './prices.js';

const num = v => String(v).replace('.', ',');
const owner = e => Object.keys(WC.TONED).find(k => WC.TONED[k].includes(e));

const art = x => (x.art ? `артикул ${x.art}` : 'артикул не найден');

/* Источник цены с учетом проекта и каталога. x - позиция Kronas из кода или undefined.
   catalog: цена отличается от прайса в коде, поэтому страница Kronas и примечание к цене (note) к ней не относятся,
   остается описание товара (about) */
function rated(key, x) {
  const r = rateOf(key);
  if (!r) return undefined;
  if (x && r.p === x.p) return { ...x, key, fixed: r.fixed };
  const from = r.fixed ? 'зафиксирована в проекте' : `из каталога${r.src ? ': ' + r.src : ''}`;
  return { p: r.p, catalog: true, as: [from, x?.about].filter(Boolean).join(', '), art: x?.art, key, fixed: r.fixed };
}

/* Цена из файла, загруженного в проект, по названию строки сметы */
function named(name, key) {
  const f = fileSource(name);
  return f && { ...f, key };
}

/* Цена из файла, загруженного в проект, по артикулу важнее цены каталога */
function cost(key, x) {
  const past = pastKeys(key).filter(k => /^a/.test(k)),
    p = [x.art, ...past.map(k => k.slice(1))].map(a => a && filePrice(a)).find(Boolean);
  return p ? { p, file: true, as: 'из файла прайса: ' + x.about, art: x.art, key } : rated(key, x);
}

/* Позиция Kronas для декора, поля те же, что у priceOf */
const plateOf = d => ({
  p: d.p,
  url: d.url,
  as: [d.note, art(d)].filter(Boolean).join(', '),
  about: art(d),
  note: d.note,
  also: d.also,
  art: d.art,
});

const sideOf = e => (WC.EDGE[e].t >= 2 ? 'thick' : 'thin');

function edgeOf(d, e) {
  const x = d.edge?.[sideOf(e)];
  if (d.edge?.like) return priceOf(d.edge.like[sideOf(e)], '');
  if (!x) return undefined;
  const gap = Math.round((x.t - WC.EDGE[e].t) * 10) / 10,
    odd = gap ? `: ${gap > 0 ? 'толще' : 'тоньше'} на ${num(Math.abs(gap))} мм, пильный размер изменится` : '',
    about = `аналог ${x.name}, ${art(x)}${odd}`;
  return { p: x.p, url: x.url, as: about, about, art: x.art };
}

function edgeFrom(d, e) {
  const x = edgeOf(d, e);
  if (!x) return undefined;
  return d.edge.like ? rated(keyOfEdge(d, sideOf(e)), x) : cost(keyOfEdge(d, sideOf(e)), x);
}

/* Название, под которым позиция записана в смете: по нему хранится цена из файла */
function nameOf(kind, key, d) {
  if (kind === 'mat') return (d || WC.HOME[key]).name;
  return WC.MAT[owner(key)].decor === d ? WC.EDGE[key].name : d ? '' : WC.HOME_EDGE[key].name;
}

/* id: "mat-F" или "edge-P2". d - декор или undefined для исходного материала */
export function decorRow(id, d) {
  const [kind, key] = id.split('-'),
    good = !d ? keyOfRow(id) : kind === 'mat' ? keyOfPlate(d) : keyOfEdge(d, sideOf(key)),
    file = named(nameOf(kind, key, d), good);
  if (!d) return { id, from: file || rated(good, priceOf(id, '')) };
  return { id: `${id}-${d.id}`, from: file || (kind === 'mat' ? cost(good, plateOf(d)) : edgeFrom(d, key)) };
}

const decorOf = id => {
  const [kind, key] = id.split('-'),
    k = kind === 'mat' ? key : kind === 'edge' ? owner(key) : '';
  return k && WC.MAT[k].decor;
};

/* Строка сметы: цена из файла, затем цена проекта или каталога для декора, взятого в проект, или исходной позиции */
export function priced(x) {
  const d = decorOf(x.id);
  if (d) return { ...x, ...decorRow(x.id, d) };
  const key = keyOfRow(x.id, x.n);
  return { ...x, from: named(x.n, key) || rated(key, priceOf(x.id, x.n)) };
}

/* Позиция Kronas для плиты или кромки проекта: артикул и отличие от проекта */
export function supplier(id) {
  const d = decorOf(id),
    from = d ? (id.startsWith('mat') ? plateOf(d) : edgeOf(d, id.split('-')[1])) : priceOf(id, '');
  return { as: from?.as || '', no: from?.art || '' };
}
