/* Копия данных: записи всех проектов и каталога цен одним списком, ключ с приставкой проекта */
import { Store } from '../../../base/store/index.js';
import { openProject } from '../projects/list.js';

export const SHARED = 'all'; // область общих записей: список проектов и каталог цен
const MARK = '__';

const area = id => (id === SHARED ? Store.shared : Store.of(id));

export const keyOf = (id, key) => (id === Store.first ? '' : id + MARK) + key;

/* Ключ записи проекта в списке проектов */
export const recordOf = id => keyOf(SHARED, 'pr-' + id);

export const withArea = (id, data) => Object.fromEntries(Object.entries(data).map(([k, v]) => [keyOf(id, k), v]));

/* Ключ с приставкой -> [код области, ключ без приставки] */
export function split(k) {
  const i = k.indexOf(MARK);
  return i < 0 ? [Store.first, k] : [k.slice(0, i), k.slice(i + MARK.length)];
}

/* Map: код области -> записи без приставки */
export function byArea(flat) {
  const parts = new Map();
  for (const [k, v] of Object.entries(flat)) {
    const [id, key] = split(k);
    if (!parts.has(id)) parts.set(id, {});
    parts.get(id)[key] = v;
  }
  return parts;
}

/* Коды проектов из списка записей. Первый проект есть всегда */
export const idsIn = flat => {
  const start = recordOf(''),
    ids = Object.keys(flat)
      .filter(k => k.startsWith(start))
      .map(k => k.slice(start.length));
  return [Store.first, ...ids.filter(id => id !== Store.first && Store.isId(id)).sort()];
};

/* Все записи хранилища */
export function snapshot() {
  const shared = withArea(SHARED, Store.shared.all());
  return Object.assign(shared, ...idsIn(shared).map(id => withArea(id, area(id).all())));
}

/* Коды проектов, которые изменение удаляет */
export const removedBy = change => idsIn(change).filter(id => id !== Store.first && change[recordOf(id)] === null);

/* Записывает изменения во все области. Сначала освобождается место удаленных проектов. Список проектов записывается
   раньше записей проекта: у закрытого проекта цены не дополняются из каталога */
export function write(change) {
  const parts = byArea(change),
    removed = removedBy(change);
  if (removed.includes(Store.project)) openProject(Store.first);
  for (const id of removed) {
    area(id).put(Object.fromEntries(Object.keys(area(id).all()).map(k => [k, null])));
    parts.delete(id);
  }
  for (const id of new Set([SHARED, ...parts.keys()])) area(id).put(parts.get(id) || {});
}
