/* Запросы к базе цен: поиск по названию и артикулу, цена на дату, история, изменения между загрузками */
import { code, fold } from '../src/core/price/text.js';

/* Последняя загрузка с товаром не позже даты. gone = 1: в более новой загрузке того же списка товара уже нет */
const AT = `
  WITH known AS (SELECT * FROM loads WHERE date <= $date),
    newest AS (SELECT supplier, list, max(date) AS date FROM known GROUP BY supplier, list)
  SELECT i.id, i.supplier, i.code, i.name, p.price, p.unit, p.section, l.list, l.date, l.date < n.date AS gone
  FROM items i
    JOIN prices p ON p.item = i.id
    JOIN known l ON l.id = p.load
    JOIN newest n ON n.supplier = l.supplier AND n.list = l.list
  WHERE l.date = (SELECT max(k.date) FROM prices q JOIN known k ON k.id = q.load WHERE q.item = i.id)`;

/* Цены товара по датам загрузок, только строки с изменением цены или единицы */
export function history(db, id, date = '9999') {
  return db
    .prepare(
      `SELECT l.date, p.price, p.unit FROM prices p JOIN loads l ON l.id = p.load
       WHERE p.item = ? AND l.date <= ? ORDER BY l.date`,
    )
    .all(id, date)
    .filter((r, i, all) => !i || r.price !== all[i - 1].price || r.unit !== all[i - 1].unit);
}

/* since - дата, с которой действует цена */
const dated = (db, rows, date) => rows.map(r => ({ ...r, since: history(db, r.id, date).at(-1).date }));

/* Все слова запроса входят в одно из названий или артикул. Буквы кириллицы и латиницы одного вида равны */
export function search(db, query, { date = '9999', list = '', limit = 30 } = {}) {
  const words = fold(query).split(' ').filter(Boolean);
  if (!words.length) return { total: 0, rows: [] };
  const named = Object.fromEntries(words.map((w, i) => ['w' + i, w])),
    has = words.map((_, i) => `instr(s.search, $w${i})`).join(' AND '),
    rows = db
      .prepare(
        `${AT} AND i.id IN (SELECT s.item FROM names s WHERE ${has})
         GROUP BY i.id ORDER BY gone, p.price IS NULL, l.list, p.section, i.name`,
      )
      .all({ date, ...named })
      .filter(r => fold(r.list).includes(fold(list)));
  return { total: rows.length, rows: dated(db, rows.slice(0, limit), date) };
}

export function byCode(db, art, date = '9999') {
  const key = code(art);
  return dated(db, db.prepare(`${AT} AND i.code <> '' AND i.key = $key GROUP BY i.id`).all({ date, key }), date);
}

export const loads = db =>
  db
    .prepare(
      `SELECT l.date, l.supplier, l.list, l.file, count(*) AS items, count(p.price) AS priced
       FROM loads l JOIN prices p ON p.load = l.id GROUP BY l.id ORDER BY l.date, l.list`,
    )
    .all();

/* Разница последней загрузки каждого списка с предыдущей: { list, from, to, changed, added, gone } */
export function changes(db) {
  const all = Map.groupBy(db.prepare('SELECT * FROM loads ORDER BY date').all(), l => `${l.supplier} ${l.list}`),
    read = db.prepare(
      'SELECT i.id, i.code, i.name, p.price, p.unit FROM prices p JOIN items i ON i.id = p.item WHERE p.load = ?',
    ),
    out = [];
  for (const [list, group] of all) {
    if (group.length < 2) continue;
    const [a, b] = group.slice(-2),
      old = new Map(read.all(a.id).map(r => [r.id, r])),
      now = read.all(b.id),
      kept = new Set(now.map(r => r.id));
    out.push({
      list,
      from: a.date,
      to: b.date,
      changed: now
        .filter(r => old.has(r.id) && (old.get(r.id).price !== r.price || old.get(r.id).unit !== r.unit))
        .map(r => ({ ...r, was: old.get(r.id).price, wasUnit: old.get(r.id).unit })),
      added: now.filter(r => !old.has(r.id)),
      gone: [...old.values()].filter(r => !kept.has(r.id)),
    });
  }
  return out;
}
