/* Таблицы из файла: вид файла определяется по первым байтам, а не по расширению */
import { csv, decode } from './csv.js';

/* zip (XLSX) и ole (XLS) читает SheetJS, html и text - после определения кодировки */
export function sort(bytes) {
  const u = new Uint8Array(bytes.slice(0, 4000)),
    at = (...b) => b.every((v, i) => u[i] === v);
  if (at(0x50, 0x4b)) return 'book';
  if (at(0xd0, 0xcf, 0x11, 0xe0)) return 'book';
  const wide = at(0xff, 0xfe) || at(0xfe, 0xff);
  if (!u.length || at(0x25, 0x50, 0x44, 0x46) || (!wide && u.includes(0))) return null;
  return /^\s*</.test(decode(bytes.slice(0, 200))) ? 'html' : 'text';
}

/* Валюта хранится в формате ячейки: число 12 с видом "$12" заменяется текстом "12 USD".
   Границы листа считаются по заполненным ячейкам: в выгрузках бывает указан миллион пустых строк */
function tidy(sheet, utils) {
  const end = { r: 0, c: 0 };
  for (const a in sheet) {
    const cell = sheet[a];
    if (a[0] === '!' || cell.v === undefined || cell.v === '') continue;
    const at = utils.decode_cell(a);
    end.r = Math.max(end.r, at.r);
    end.c = Math.max(end.c, at.c);
    const sign = cell.t === 'n' && /[$€]|usd|eur/i.exec(cell.w || '');
    if (sign) Object.assign(cell, { t: 's', v: `${cell.v} ${/\$|usd/i.test(sign[0]) ? 'USD' : 'EUR'}` });
  }
  if (sheet['!ref']) sheet['!ref'] = utils.encode_range({ r: 0, c: 0 }, end);
  return sheet;
}

/* [{ name, rows }]. XLSX - библиотека SheetJS, для CSV не нужна */
export function sheets(bytes, XLSX) {
  const what = sort(bytes);
  if (what === 'text') return [{ name: '', rows: csv(decode(bytes)) }];
  const wb = what === 'html' ? XLSX.read(decode(bytes), { type: 'string' }) : XLSX.read(bytes, { type: 'array' });
  return wb.SheetNames.map(name => ({
    name,
    rows: XLSX.utils.sheet_to_json(tidy(wb.Sheets[name], XLSX.utils), { header: 1, raw: true, defval: '' }),
  })).filter(s => s.rows.length);
}
