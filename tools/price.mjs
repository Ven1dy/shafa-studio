/* Команда npm run price: загрузка прайсов в базу, поиск цены по названию и артикулу */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { readBook } from './price-book.mjs';
import { open, save } from './price-db.mjs';
import { byCode, changes, history, loads, search } from './price-query.mjs';

const DIR = fileURLToPath(new URL('../price/', import.meta.url)),
  BASE = path.join(DIR, 'prices.sqlite');

const HELP = `npm run price -- <команда>
  load [файл ...]      загрузить прайсы, без имен файлов - все XLSX из папки price
  find <слова>         поиск по названию или части артикула
  code <артикул ...>   цена и история по артикулу
  changes              что изменилось в последней загрузке
  loads                список загрузок
Параметры:
  --date ГГГГ-ММ-ДД    load: дата цен, без нее - сегодня; find и code: цена на эту дату
  --list <слово>       find: только в этом прайсе, например "плитні"
  --limit <число>      find: строк в выводе, без него 30
  --json               find и code: вывод в JSON`;

const today = () => new Date().toLocaleDateString('sv-SE'); // ГГГГ-ММ-ДД по местному времени
const money = (p, unit) => (p === null ? 'цены нет' : `${p.toFixed(2)} грн${unit ? '/' + unit : ''}`);

const line = r =>
  `${r.code || '-'}\t${money(r.price, r.unit)}\tс ${r.since}\t${r.name}\t[${r.list}: ${r.section}]` +
  (r.gone ? `\tнет в новом прайсе, последний раз ${r.date}` : '');

function load(files, date = today()) {
  const books = files.length
    ? files
    : fs
        .readdirSync(DIR)
        .filter(f => /\.xlsx?$/i.test(f) && !f.startsWith('~$'))
        .map(f => path.join(DIR, f));
  const db = open(BASE);
  for (const file of books) {
    const name = path.basename(file);
    try {
      const r = save(db, { ...readBook(file), file: name }, date);
      if (r.same) console.log(`${name}: не изменился после загрузки ${r.same}, пропущен`);
      else
        console.log(
          `${name}: ${date}, строк ${r.rows}, товаров ${r.items}, из них без цены ${r.empty}` +
            (r.replaced ? ', прежняя загрузка на эту дату заменена' : ''),
        );
      for (const [a, b] of r.clash || [])
        console.log(`  повтор ${a.code} ${a.name}: взята ${money(a.price, a.unit)}, есть ${money(b.price, b.unit)}`);
    } catch (e) {
      console.error(`${name}: не загружен, ${e.message}`);
      process.exitCode = 1;
    }
  }
}

function showChanges(db) {
  const all = changes(db);
  if (!all.length) console.log('Сравнивать не с чем: у каждого прайса одна загрузка');
  for (const c of all) {
    console.log(
      `${c.list}, ${c.from} -> ${c.to}: цена ${c.changed.length}, новых ${c.added.length}, нет ${c.gone.length}`,
    );
    for (const r of c.changed)
      console.log(`  ${r.code || '-'}\t${money(r.was, r.wasUnit)} -> ${money(r.price, r.unit)}\t${r.name}`);
  }
}

function showCodes(db, codes, { date, json }) {
  const found = codes.map(c => [c, byCode(db, c, date).map(r => ({ ...r, history: history(db, r.id, date) }))]);
  if (json) return console.log(JSON.stringify(Object.fromEntries(found), null, 2));
  for (const [c, rows] of found) {
    if (!rows.length) console.log(`${c}\tне найден`);
    for (const r of rows) {
      console.log(line(r));
      if (r.history.length > 1) for (const h of r.history) console.log(`  ${h.date}\t${money(h.price, h.unit)}`);
    }
  }
}

function showFound(db, query, { date, list, limit, json }) {
  const { total, rows } = search(db, query, { date, list, limit: +limit || 30 });
  if (json) return console.log(JSON.stringify(rows, null, 2));
  rows.forEach(r => console.log(line(r)));
  console.log(total > rows.length ? `Показано ${rows.length} из ${total}` : `Найдено: ${total}`);
}

const text = { type: 'string' },
  { values, positionals } = parseArgs({
    allowPositionals: true,
    options: { date: text, list: text, limit: text, json: { type: 'boolean' } },
  }),
  [command, ...rest] = positionals;

if (values.date && !/^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(values.date))
  throw new Error('Дата указывается в виде ГГГГ-ММ-ДД');
if (command === 'load') load(rest, values.date);
else if (!['find', 'code', 'changes', 'loads'].includes(command)) console.log(HELP);
else if (!fs.existsSync(BASE)) throw new Error('Базы цен нет: выполните npm run price -- load');
else {
  const db = open(BASE, { readOnly: true });
  if (command === 'find') showFound(db, rest.join(' '), values);
  if (command === 'code') showCodes(db, rest, values);
  if (command === 'changes') showChanges(db);
  if (command === 'loads') console.table(loads(db));
}
