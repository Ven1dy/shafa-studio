/* Чтение CSV: кодировка UTF-8, UTF-16 или windows-1251, разделитель, кавычки */

export function decode(bytes) {
  const u = new Uint8Array(bytes),
    as = (name, opt) => new TextDecoder(name, opt).decode(u);
  if (u[0] === 0xff && u[1] === 0xfe) return as('utf-16le');
  if (u[0] === 0xfe && u[1] === 0xff) return as('utf-16be');
  try {
    return as('utf-8', { fatal: true });
  } catch (e) {
    return as('windows-1251');
  }
}

/* Строки таблицы. Кавычки внутри ячейки удвоены, перенос строки в кавычках не заканчивает строку */
function split(text, sep) {
  const rows = [];
  let row = [],
    cell = '',
    quoted = false;
  const push = () => {
    row.push(cell.trim());
    cell = '';
  };
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c !== '"') cell += c;
      else if (text[i + 1] === '"') cell += text[++i];
      else quoted = false;
    } else if (c === '"' && !cell.trim()) {
      quoted = true;
      cell = '';
    } else if (c === sep) push();
    else if (c === '\n') {
      push();
      rows.push(row);
      row = [];
    } else cell += c;
  }
  push();
  rows.push(row);
  return rows;
}

/* Доля строк, где число колонок одинаково и больше одной */
function even(rows) {
  const n = {};
  let total = 0;
  for (const r of rows) {
    if (r.length === 1 && !r[0]) continue;
    total++;
    n[r.length] = (n[r.length] || 0) + 1;
  }
  const [cols, count] = Object.entries(n).sort((a, b) => b[1] - a[1])[0] || [1, 0];
  return +cols > 1 ? count / total : 0;
}

/* Запятая проверяется последней: в файле с ";" или табуляцией она стоит в ценах */
export function csv(source) {
  let text = source.replace(/^\ufeff/, '').replace(/\r\n?/g, '\n');
  const named = /^sep=(.)\n/i.exec(text);
  if (named) return split(text.slice(named[0].length), named[1]);
  const head = text.slice(0, 40000),
    sample = head.length < text.length ? head.slice(0, head.lastIndexOf('\n')) : head;
  let best = ['\t', 0];
  for (const sep of ['\t', ';', ',', '|']) {
    const share = even(split(sample, sep));
    if (share > best[1] + 0.15) best = [sep, share];
  }
  return split(text, best[0]);
}
