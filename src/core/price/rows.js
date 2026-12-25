/* Строки прайса: артикул, название, цена, единица и признаки с учетом строк разделов */
import { kind } from './kinds.js';
import { code, fold, norm } from './text.js';
import { inherit, isPlate, traits } from './traits.js';
import { foreign, money, unitIn, unitOf } from './unit.js';

const text = v => String(v ?? '').trim();

/* Единица "100 шт" или "тыс. шт" - упаковка с известным числом штук */
function measure(v) {
  const t = norm(v),
    n = /^т[иы]с/.test(t) ? 1000 : +(/^(\d+)\s*шт/.exec(t)?.[1] || 1);
  return n > 1 ? { unit: 'упак', pack: n } : { unit: unitOf(t), pack: null };
}

/* sheet - { name, rows }, map - результат detect() или выбор пользователя. map.board - единица плит, если в прайсе
   ее нет: "лист" или "м2" */
export function items(sheet, map) {
  const { cols, titles, start } = map,
    title = cols.price < 0 ? '' : titles[cols.price],
    titleUnit = unitIn(title),
    titleCur = foreign(title),
    cache = new Map(),
    out = [];
  let section = '',
    chain = false; // предыдущая строка тоже заголовок раздела
  if (cols.price < 0 || (cols.art < 0 && cols.name < 0 && cols.code < 0)) return out;
  const base = s => {
    if (!cache.has(s)) cache.set(s, traits(s));
    return cache.get(s);
  };
  for (let i = start; i < sheet.rows.length; i++) {
    const r = sheet.rows[i],
      get = k => (cols[k] < 0 ? '' : text(r[cols[k]])),
      m = money(r[cols.price]),
      name = get('name'),
      arts = [get('art'), get('code')].filter(Boolean);
    if (!m) {
      const cells = r.map(text).filter(Boolean);
      if (cells.length === 1 && /[a-zа-яіїє]/i.test(cells[0])) {
        section = chain ? `${section} / ${cells[0]}` : cells[0];
        chain = true;
      } else if (cells.length) chain = false;
      continue;
    }
    chain = false;
    if (!name && !arts.length) continue;
    const thick = get('thick'),
      size = `${get('size')} ${/^[\d.,]+$/.test(thick) ? thick + ' мм' : thick}`,
      own = measure(get('unit')),
      above = [get('group'), section, sheet.name].filter(Boolean),
      k = kind(norm(name)) || above.map(s => base(s).kind).find(Boolean) || null,
      t = above.reduce((a, s) => inherit(a, base(s)), traits(name, size, k));
    if (own.pack) t.pack = own.pack;
    out.push({
      name: name || arts[0],
      art: arts[0] || '',
      arts: arts.map(code),
      p: m.p,
      unit: m.unit || titleUnit || own.unit || (isPlate(t.kind) && map.board) || null,
      cur: m.cur || titleCur,
      where: `${sheet.name ? sheet.name + ', ' : ''}строка ${i + 1}`,
      section,
      key: fold(`${name} ${arts.join(' ')}`),
      t,
    });
  }
  return out;
}
