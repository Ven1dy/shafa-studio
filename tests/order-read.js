/* Чтение файлов заказа для проверки: книга Excel и чертежи DXF */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

vm.runInThisContext(fs.readFileSync('vendor/xlsx.full.min.js', 'utf8'));
const { XLSX } = globalThis;

export const near = (a, b) => Math.abs(a - b) < 0.02;

/* Книга записывается и читается заново: проверяется то, что увидит цех */
export function readBook(sheets) {
  const wb = XLSX.utils.book_new();
  for (const [name, rows] of sheets) XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(rows), name);
  const back = XLSX.read(XLSX.write(wb, { type: 'array', bookType: 'xlsx' }), { type: 'array' });
  return Object.fromEntries(back.SheetNames.map(n => [n, XLSX.utils.sheet_to_json(back.Sheets[n], { defval: '' })]));
}

/* Объекты DXF R12: тип, слой, точки X и Y */
function readDxf(text) {
  const a = text.split('\r\n'),
    list = [];
  let on = false;
  for (let i = 0; i + 1 < a.length; i += 2) {
    const c = +a[i],
      v = a[i + 1];
    if (c === 2 && v === 'ENTITIES') on = true;
    if (!on) continue;
    if (c === 0) list.push({ type: v, x: [], y: [] });
    else if (c === 8) list.at(-1).layer = v;
    else if (c === 40) list.at(-1).r = +v;
    else if (c === 10 || c === 11) list.at(-1).x.push(+v);
    else if (c === 20 || c === 21) list.at(-1).y.push(+v);
  }
  return list;
}

/* Строка "Детали" и ее отверстия против чертежей DXF, которые лежат в том же архиве */
export function checkDxf(row, holes, files) {
  const L = row['Длина готовая, мм'],
    W = row['Ширина готовая, мм'];
  let circles = 0;
  for (const [i, name] of row['Файл DXF'].split(', ').entries()) {
    const all = readDxf(files['detali/' + name]),
      path = all.filter(e => e.type === 'VERTEX' && e.layer === 'CONTOUR'),
      drill = all.filter(e => e.type === 'CIRCLE'),
      at = `№${row['№']}, ${name}: `;
    assert.equal(Math.max(...path.flatMap(e => e.x)), L, at + 'длина');
    assert.equal(Math.max(...path.flatMap(e => e.y)), W, at + 'ширина');
    circles += drill.length;
    for (const h of holes) {
      const [x, y, d] = [h['X, мм'], h['Y, мм'], h['Диаметр, мм']],
        side = h['Где'].replace('торец ', '');
      if (h['Где'] === 'сторона ' + 'AB'[i])
        assert.ok(
          drill.some(c => near(c.x[0], x) && near(c.y[0], y) && near(c.r * 2, d)),
          `${at}нет отверстия ${x};${y}`,
        );
      else if (side !== h['Где']) {
        assert.ok(
          { лево: near(x, 0), право: near(x, L), низ: near(y, 0), верх: near(y, W) }[side],
          at + 'торец ' + side,
        );
        const wall = /лево|право/.test(side) ? 'y' : 'x',
          deep = wall === 'y' ? 'x' : 'y',
          p = { x, y };
        const run = all.filter(
          e => e.type === 'LINE' && e.layer.startsWith('EDGE_') && near(Math.abs(e[wall][0] - p[wall]), d / 2),
        );
        if (i === 0)
          assert.ok(
            run.some(e => near(e[deep][0], p[deep]) && near(Math.abs(e[deep][1] - e[deep][0]), h['Глубина, мм'])),
            `${at}нет отверстия в торец ${x};${y}`,
          );
      }
    }
  }
  return circles;
}
