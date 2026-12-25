/* Признаки товара из названия: вид, толщина, лист, сечение кромки, размеры, производитель, коды */
import { base, brand, kind } from './kinds.js';
import { codes, norm, SIZE, surface, words } from './text.js';

const PLATE = ['dsp', 'hdf', 'mdf', 'ply', 'top'];
export const isPlate = k => PLATE.includes(k);

const all = (text, re, f = m => +m[1]) => [...text.matchAll(re)].map(f);

/* Лист и толщина: 2800x2070x18, 18x2800x2070 или 2.8x2.07 в метрах */
function plate(sizes, mm) {
  let sheet = null,
    thick = null;
  for (const s of sizes) {
    const meters = s.slice(0, 2).every(v => v >= 1 && v < 5),
      n = meters ? s.map((v, i) => (i < 2 ? v * 1000 : v)) : s,
      big = n.filter(v => v >= 1000).sort((a, b) => b - a);
    if (big.length === 2) {
      sheet = big;
      thick = n.find(v => v <= 60) ?? thick;
    }
  }
  return { sheet, thick: thick ?? mm.find(v => v <= 60) ?? null };
}

/* Сечение кромки: ширина 15-70 мм и толщина до 3 мм в любом порядке */
function edge(sizes) {
  const s = sizes.map(x => x.slice(0, 2).sort((a, b) => b - a)).find(([w, t]) => w >= 15 && w <= 70 && t <= 3);
  return s ? { width: s[0], thick: s[1] } : { width: null, thick: null };
}

/* extra - колонки размера и толщины, known - вид, если он известен заранее */
export function traits(name, extra = '', known = null) {
  const own = norm(name),
    text = norm(`${name} ${extra}`),
    k = known || kind(own),
    sizes = all(text, SIZE, m => m[0].split('x').map(Number)),
    rest = text.replace(SIZE, ' '),
    mm = all(rest, /(\d+(?:\.\d+)?)\s*(?:мм|mm)(?![a-zа-я])/g),
    range = /(\d+)\s*-\s*(\d+)\s*(?:мм|mm)/.exec(rest);
  return {
    kind: k,
    ...(isPlate(k) ? plate(sizes, mm) : k === 'edge' ? edge(sizes) : { thick: null }),
    dims: sizes[0] || null,
    mm,
    range: range ? [+range[1], +range[2]] : null,
    len: mm.find(v => v >= 100) ?? all(rest, /(?:^|[^a-z])l\s*=?\s*(\d{3,4})/g)[0] ?? null,
    brand: brand(own.replace(/в тон [^ ]+/g, ' ')),
    base: base(own),
    codes: codes(own),
    parts: codes(own, true),
    words: words(own),
    surface: surface(own),
    plastic: /пвх|pvc/.test(own) ? 'ПВХ' : /abs|абс/.test(own) ? 'ABS' : null,
    wet: /волог|влаго|moist/.test(own) || /(^| )mr( |$)/.test(own),
    kit: /комплект|набор|набир|(^| )[зс] планк| \+ /.test(own),
    flaw: /уцин|уцен|некондиц|обризок|обрезок|залишок|остаток|брак/.test(own),
    pack: +(/(\d[\d ]*)\s*(?:шт|pcs)/.exec(rest)?.[1] || '0').replace(/ /g, '') || null,
    roll: +/(\d+)\s*(?:м\.?п|пог|м(?![а-я0-9]))/.exec(rest)?.[1] || null,
  };
}

/* Недостающие признаки берутся из строки раздела и названия листа книги */
export function inherit(own, section) {
  const t = { ...own };
  for (const f of ['kind', 'brand', 'sheet', 'thick', 'width', 'plastic', 'base']) t[f] ??= section[f] ?? null;
  return t;
}
