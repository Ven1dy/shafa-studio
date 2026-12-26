/* База цен поставщика: SQLite, каждая загрузка прайса хранится со своей датой */
import { createHash } from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import { code, fold } from '../src/core/price/text.js';

/* loads  - загрузки: один список (файл прайса) на одну дату
   items  - товары и услуги. key - артикул, у строк без артикула - список, раздел и название
   names  - все названия товара, search - название и артикул для поиска
   prices - цена товара в загрузке, NULL - строка в прайсе есть, а цены нет */
const SCHEMA = `
  CREATE TABLE IF NOT EXISTS loads (id INTEGER PRIMARY KEY, date TEXT NOT NULL, supplier TEXT NOT NULL,
    list TEXT NOT NULL, file TEXT NOT NULL, sha TEXT NOT NULL, UNIQUE (supplier, list, date));
  CREATE TABLE IF NOT EXISTS items (id INTEGER PRIMARY KEY, supplier TEXT NOT NULL, key TEXT NOT NULL,
    code TEXT NOT NULL, name TEXT NOT NULL, UNIQUE (supplier, key));
  CREATE TABLE IF NOT EXISTS names (item INTEGER NOT NULL REFERENCES items, name TEXT NOT NULL, search TEXT NOT NULL,
    PRIMARY KEY (item, name)) WITHOUT ROWID;
  CREATE TABLE IF NOT EXISTS prices (item INTEGER NOT NULL REFERENCES items, load INTEGER NOT NULL REFERENCES loads,
    section TEXT NOT NULL, unit TEXT NOT NULL, price REAL, PRIMARY KEY (item, load)) WITHOUT ROWID;`;

export function open(file, options = {}) {
  const db = new DatabaseSync(file, options);
  if (!options.readOnly) db.exec(SCHEMA);
  return db;
}

const keyOf = (list, r) => (r.code ? code(r.code) : fold(`${list} / ${r.section} / ${r.name}`));

/* Запись строк загрузки. fresh - загрузка последняя по дате: название товара берется из нее */
function write(db, load, book, fresh) {
  const { supplier, list, rows } = book,
    find = db.prepare('SELECT id FROM items WHERE supplier = ? AND key = ?'),
    add = db.prepare('INSERT INTO items (supplier, key, code, name) VALUES (?, ?, ?, ?)'),
    rename = db.prepare('UPDATE items SET code = ?, name = ? WHERE id = ?'),
    name = db.prepare('INSERT OR IGNORE INTO names VALUES (?, ?, ?)'),
    price = db.prepare('INSERT INTO prices VALUES (?, ?, ?, ?, ?)'),
    seen = new Map(),
    clash = [];
  for (const r of rows) {
    const key = keyOf(list, r),
      id = find.get(supplier, key)?.id ?? Number(add.run(supplier, key, r.code, r.name).lastInsertRowid);
    name.run(id, r.name, fold(`${r.name} ${r.code}`));
    const first = seen.get(id);
    if (first) {
      if (first.price !== r.price || first.unit !== r.unit) clash.push([first, r]);
      continue;
    }
    seen.set(id, r);
    if (fresh) rename.run(r.code, r.name, id);
    price.run(id, load, r.section, r.unit, r.price);
  }
  return { rows: rows.length, items: seen.size, empty: [...seen.values()].filter(r => r.price === null).length, clash };
}

/* Загрузка списка на дату. Повтор на ту же дату заменяет прежнюю загрузку. Файл, который не изменился после последней
   загрузки, пропускается: иначе старые цены получили бы новую дату. clash - повторы артикула с другой ценой */
export function save(db, book, date) {
  const { supplier, list, file, bytes } = book,
    sha = createHash('sha256').update(bytes).digest('hex'),
    last = db.prepare('SELECT * FROM loads WHERE supplier = ? AND list = ? ORDER BY date DESC').get(supplier, list);
  if (!book.rows.length) throw new Error('в файле нет строк с товарами');
  if (last?.sha === sha) return { same: last.date };
  db.exec('BEGIN');
  try {
    const old = db
      .prepare('SELECT id FROM loads WHERE supplier = ? AND list = ? AND date = ?')
      .get(supplier, list, date);
    if (old) {
      db.prepare('DELETE FROM prices WHERE load = ?').run(old.id);
      db.prepare('DELETE FROM loads WHERE id = ?').run(old.id);
    }
    const { lastInsertRowid: id } = db
        .prepare('INSERT INTO loads (date, supplier, list, file, sha) VALUES (?, ?, ?, ?, ?)')
        .run(date, supplier, list, file, sha),
      out = write(db, id, book, !last || last.date <= date);
    db.exec('COMMIT');
    return { ...out, replaced: !!old };
  } catch (e) {
    db.exec('ROLLBACK');
    throw e;
  }
}
