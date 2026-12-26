/* Проверка своих обрезков: итоги, заказ в цех, DXF, список в Store и копия данных */
import assert from 'node:assert/strict';
import { WC } from '../src/core/calc/index.js';
import { Out } from '../src/core/out/index.js';
import { changes, kinds, makeFile, readFile } from '../src/sections/portal/backup/data.js';
import { TRIES, countParts, report } from './saw.js';

const { OWN } = WC;
const many = (n, L, W, clean = false) => Array.from({ length: n }, () => ({ L, W, clean }));

/* Итоги, заказ и DXF: обрезки не покупаются, распил на них считается, размеры свои */
const b = WC.build({}),
  plain = Object.fromEntries(WC.MK.map(k => [k, WC.nest(b.rows, k, TRIES)])),
  sheets = { ...plain, B: OWN.nest(b.rows, 'B', TRIES, undefined, many(3, 1500, 900), plain.B) },
  cut = l => WC.totals(b, l).cuts.find(c => c.k === 'B');
assert.deepEqual([cut(plain).sheets, cut(plain).own], [3, 0]);
assert.deepEqual([cut(sheets).sheets, cut(sheets).own], [2, 3]);
assert.ok(Math.abs(cut(sheets).len - sheets.B.reduce((a, s) => a + s.len, 0)) < 1e-9, 'длина резов');
const files = Object.fromEntries(Out.cnc(b, sheets)),
  dxf = files['raskroy/antracit_obrezok_1_1500x900.dxf'];
assert.ok(files['raskroy/antracit_2.dxf'] && !files['raskroy/antracit_3.dxf'], 'файлы листов');
assert.match(dxf, /\$EXTMAX\r\n10\r\n1500\r\n20\r\n900\r\n/, 'размер обрезка в DXF');
const book = Object.fromEntries(
    Out.orderSheets(Out.order(b, sheets), { ask: [], art: () => ({ no: '', as: '' }), date: '' }),
  ),
  own = book['Раскрой, справка'].filter(r => /^обрезок/.test(r[1]));
assert.equal(own.length, WC.ownOnes(sheets.B).flatMap(s => s.put).length);
assert.ok(own.every(r => r[5] >= WC.TRIM && r[5] + r[7] <= 900 - WC.TRIM + 0.1));
assert.equal(book['Титул'].filter(r => /плита заказчика/.test(r[1])).length, 3);
const buy = WC.boughtOnly(b.rows, sheets);
assert.equal(WC.boughtOnly(b.rows, plain).rows, b.rows);
assert.deepEqual(countParts(buy.rows, 'B', buy.sheets.B), [], 'детали покупных листов');

/* Список: запись, проверка, сложение, декор */
const text = 'B.1200.600.2|B-k003.900.400.1.c|D.600.1200.1';
assert.equal(OWN.write(OWN.read(text)), text);
assert.deepEqual(OWN.read('B.1200.600|X.1.1.1|B.99.600.1|B.1200.600.0|<b>|'), [], 'поврежденные строки');
assert.deepEqual(OWN.read(undefined), []);
const p = { k: 'B', d: '', L: 600, W: 1200, n: 1, clean: false },
  list = OWN.read(text);
assert.equal(OWN.write(OWN.add(list, p, false)), text.replace('600.2', '600.3'), 'одинаковые складываются');
assert.equal(OWN.write(OWN.add([], p, true)), 'B.600.1200.1', 'длина вдоль рисунка сохраняется');
assert.equal(typeof OWN.add(list, { ...p, n: 19 }, false), 'string', 'слишком много одинаковых');
assert.deepEqual(OWN.pieces(list, 'B', 'k003'), many(1, 900, 400, true), 'обрезки другого декора не берутся');
assert.equal(OWN.pieces(list, 'B', '').length, 2);
for (const [x, t] of [
  [{ L: 100, W: 3000, n: 20 }, ''],
  [{ L: 99 }, 'Длина'],
  [{ L: 1200.5 }, 'Длина'],
  [{ L: null }, 'Длина'],
  [{ W: 3001 }, 'Ширина'],
  [{ W: NaN }, 'Ширина'],
  [{ n: 0 }, 'Количество'],
  [{ n: 21 }, 'Количество'],
])
  assert.ok(OWN.wrong({ ...p, ...x }).startsWith(t) && !!OWN.wrong({ ...p, ...x }) === !!t, JSON.stringify(x));
const copy = readFile(makeFile({ 'own-pieces': text }, new Date(0)));
assert.deepEqual([changes({}, copy.data, true), kinds(copy.data)], [{ 'own-pieces': text }, [['Свои обрезки', 1]]]);
report('обрезки: итоги, заказ, DXF, список', []);
