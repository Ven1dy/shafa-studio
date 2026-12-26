/* Прогресс сверления: число шагов в Store и отметка "Просверлено" */
import { Store } from '../../base/store/index.js';

// 'drill-' в ключе отметки заменяется на 'bore-': подпись размеров и количество остаются
const key = mark => 'bore-' + mark.slice(6);

/* Готовность записана только отметкой: после снятия отметки вручную прогресса нет и деталь начинается с начала */
export const saved = (mark, all) =>
  Store.has(mark) ? all : Math.max(0, Math.min(all - 1, Math.floor(Store.num(key(mark), 0))));

export function save(mark, n, all) {
  Store.set(key(mark), n < all && n ? n : null);
  Store.set(mark, n >= all || null);
}
