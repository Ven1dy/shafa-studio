/* Чтение прайса Kronas из XLSX: раздел, артикул, название, единица, цена каждой строки */
import fs from 'node:fs';
import path from 'node:path';
import { Price } from '../src/core/price/index.js';
import { money } from '../src/core/price/unit.js';

let library = null;

/* SheetJS из vendor - обычный скрипт, а проект использует модули. Компилируется один раз на все файлы */
function sheetjs() {
  if (library) return library;
  const box = { exports: {} },
    file = new URL('../vendor/xlsx.full.min.js', import.meta.url);
  new Function('module', 'exports', fs.readFileSync(file, 'utf8'))(box, box.exports);
  return (library = box.exports);
}

const text = v =>
  String(v ?? '')
    .replace(/\s+/g, ' ')
    .trim();

/* "Фасади Прайс KRONAS (1).xlsx" -> список "Фасади", поставщик "KRONAS". Пометки после поставщика не учитываются:
   новый файл с датой в имени остается тем же списком */
export function title(file) {
  const name = path.basename(file, path.extname(file)),
    m = /^(.+?)\s+прайс\s+([^\s(]+)/i.exec(name);
  return m ? { list: text(m[1]), supplier: m[2].toUpperCase() } : { list: text(name), supplier: 'KRONAS' };
}

/* Колонки по шапке. У листа услуг нет артикула и единицы */
function columns(rows) {
  for (const [i, r] of rows.entries()) {
    const at = re => r.findIndex(v => re.test(text(v))),
      name = at(/^(назва|послуга)/i),
      price = at(/^ціна/i);
    if (name >= 0 && price >= 0) return { start: i + 1, name, price, code: at(/^артикул/i), unit: at(/^одиниця/i) };
  }
  return null;
}

/* rows - [[ячейка]]. Возвращает [{ code, name, unit, section, price }]. Цена 0 в прайсе означает, что цены нет: null.
   Строка только с названием - заголовок раздела */
export function parse(rows) {
  const at = columns(rows),
    out = [];
  if (!at) throw new Error('не найдена шапка с колонками "Назва" и "Ціна"');
  let section = '';
  for (const r of rows.slice(at.start)) {
    const get = k => (at[k] < 0 ? '' : text(r[at[k]])),
      name = get('name'),
      code = get('code'),
      cell = get('price');
    if (!name && !code) continue;
    if (!code && !cell) {
      section = name;
      continue;
    }
    const price = money(r[at.price]);
    if (price?.cur) throw new Error(`цена не в гривнах: ${code} ${name}, ${cell}`);
    if (!price && cell && +cell !== 0) throw new Error(`не число в колонке цены: ${code} ${name}, ${cell}`);
    out.push({ code, name: name || code, unit: get('unit'), section, price: price?.p ?? null });
  }
  return out;
}

export function readBook(file) {
  const bytes = fs.readFileSync(file),
    buffer = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.length);
  return { bytes, ...title(file), rows: Price.sheets(buffer, sheetjs()).flatMap(s => parse(s.rows)) };
}
