/* Подбор строк прайса для сметы, поиск по прайсу, цены плит и кромки по артикулу */
import { T, MAT } from '../calc/constants.js';
import { judge } from './judge.js';
import { fold } from './text.js';
import { convert } from './unit.js';

/* Оценка 0 допускается только у работы того же вида, цена которой переводится в единицу сметы: в прайсе услуг часто
   нет колонки единиц, и предупреждение об этом уменьшает оценку */
const weak = (w, r) => r.score < 0 || (r.score === 0 && !(w.job && r.p > 0 && r.item.t.kind === w.t.kind));

/* Лучшая строка или null. Несколько равных строк с разной ценой требуют выбора пользователя */
export function best(w, list) {
  let top = null;
  const close = [];
  for (const it of list) {
    if (w.t.kind && it.t.kind && w.t.kind !== it.t.kind) continue;
    for (const v of w.alt ? [w, w.alt] : [w]) {
      const r = judge(v, it);
      /* строка с нашим артикулом и другим размером показывается с предупреждением */
      if (r.no.length && r.by !== 'артикул') continue;
      if (weak(v, r) && r.by !== 'артикул') continue;
      close.push(r);
      if (!top || r.score > top.score) top = r;
    }
  }
  if (!top) return null;
  const same = close.filter(r => r.item !== top.item && r.score >= top.score - 0.01 && r.p !== top.p);
  if (same.length) {
    top.ask.push(`подходят еще строки с другой ценой: ${same.length}`);
    top.sure = false;
  }
  return top;
}

/* Поиск: каждое слово запроса есть в названии или артикуле */
export function find(query, list, limit = 30) {
  const q = fold(query).split(' ').filter(Boolean);
  if (!q.length) return [];
  const out = [];
  for (const it of list) {
    if (q.every(w => it.key.includes(w))) out.push(it);
    if (out.length === limit) break;
  }
  return out;
}

/* Цена за лист и за метр по артикулу: плиты 18 мм, ХДФ 3 мм, кромка 22-23 мм. Строки без единицы не входят */
export function byArticle(list, limit = 4000) {
  const back = +/(\d+) мм/.exec(MAT.H.name)[1],
    out = new Map();
  for (const it of list) {
    const { kind, thick, width } = it.t,
      sheet = (kind === 'dsp' && thick === T) || (kind === 'hdf' && thick === back),
      strip = kind === 'edge' && width >= 22 && width <= 23;
    if (!it.arts.length || !it.unit || it.t.flaw || !(sheet || strip)) continue;
    const [p] = convert(it, sheet ? 'лист' : 'м', null);
    if (!p) continue;
    for (const a of it.arts) out.set(a, out.has(a) && out.get(a) !== p ? null : p);
  }
  return Object.fromEntries([...out].filter(([, p]) => p).slice(0, limit));
}
