/* Записи о вещах: ключи в Store, разбор списка, поиск */

const KEY = /^put-([a-z][\w-]*)$/;

export const keyOf = id => 'put-' + id;

/* Регистр не важен, "е" равна букве U+0451 */
const norm = s => s.toLowerCase().replace(/\u0451/g, '\u0435');

/* Вещи через запятую или по одной в строке, без повторов */
export function split(text) {
  const seen = new Set();
  return String(text)
    .split(/[,\n]/)
    .map(s => s.replace(/\s+/g, ' ').trim())
    .filter(s => s && !seen.has(norm(s)) && seen.add(norm(s)));
}

/* Три списка вещей: base - исходный, mine - из поля ввода, theirs - из Store. Правки с обеих сторон сохраняются */
export function merge(base, mine, theirs) {
  const has = (list, x) => list.some(y => norm(y) === norm(x));
  return [
    ...mine.filter(x => has(theirs, x) || !has(base, x)), // удаленное на другом устройстве не возвращается
    ...theirs.filter(x => !has(base, x) && !has(mine, x)),
  ];
}

/* Строка для Store, пустая - вещей нет */
export const pack = items => items.join(', ');

/* { id места: [вещи] } из всех записей Store */
export function records(all) {
  const out = {};
  for (const k of Object.keys(all)) {
    const id = KEY.exec(k)?.[1],
      items = id && typeof all[k] === 'string' ? split(all[k]) : [];
    if (items.length) out[id] = items;
  }
  return out;
}

/* id мест, которых нет в шкафу, а записи о них есть */
export const lost = (rec, places) => Object.keys(rec).filter(id => !places.some(p => p.id === id));

/* Вещи, в названии которых есть все слова запроса: [{ id, item }], сначала те, что с него начинаются */
export function search(rec, query) {
  const words = norm(query).split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  const hits = Object.entries(rec).flatMap(([id, items]) =>
      items.filter(item => words.every(w => norm(item).includes(w))).map(item => ({ id, item })),
    ),
    rank = hit => (norm(hit.item).startsWith(words[0]) ? 0 : 1);
  return hits.sort((a, z) => rank(a) - rank(z));
}

/* Изменения для Store.put: вещи из одного места добавляются к вещам другого */
export const moved = (rec, from, to) => ({
  [keyOf(to)]: pack(split(pack([...(rec[to] || []), ...rec[from]]))),
  [keyOf(from)]: null,
});
