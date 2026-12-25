/* Проверка заказа в цех: состав, кромка по сторонам, отверстия и размеры против расчета и DXF, чтение книги Excel */
import assert from 'node:assert/strict';
import { ceil } from '../src/base/lib/format.js';
import { WC } from '../src/core/calc/index.js';
import { Out } from '../src/core/out/index.js';
import { checkDxf, near, readBook } from './order-read.js';

const info = { ask: [['Вопрос.', 'Пояснение']], date: '01.01.2026', art: () => ({ no: '', as: '' }) };
const sum = (list, f) => list.reduce((a, x) => a + f(x), 0);

/* "2 мм - к проходу" в примечании модели записано отдельно от расчета сторон: сверяется с подписью стороны чертежа */
function checkSides(b, rows) {
  let n = 0;
  for (const v of b.variants) {
    const want = /2 мм - (к проходу|низ)/.exec(v.row.note)?.[1];
    if (!want) continue;
    const row = rows.find(r => r['№'] === v.key),
      lab = { лево: v.lab[0], право: v.lab[1], низ: v.lab[2], верх: v.lab[3] },
      thick = Object.keys(lab).filter(s => row['Кромка ' + s].startsWith('2 '));
    assert.equal(thick.length, 1, `№${v.key}: одна сторона с кромкой 2 мм`);
    // у модуля 2 проход находится со стороны комнаты
    assert.ok([want, want === 'к проходу' && 'к комнате'].includes(lab[thick[0]]), `№${v.key}: ${lab[thick[0]]}`);
    n++;
  }
  assert.ok(n > 5, 'сторон с кромкой 2 мм проверено мало');
  return n;
}

function checkOrder(p) {
  const b = WC.build(p),
    sheets = Object.fromEntries(WC.MK.map(k => [k, WC.nest(b.rows, k, 40)])),
    T = WC.totals(b, sheets),
    o = Out.order(b, sheets),
    book = readBook(Out.orderSheets(o, info)),
    rows = book['Детали'],
    holes = book['Присадка'],
    files = Object.fromEntries(Out.cnc(o.b, sheets));
  assert.deepEqual(Out.orderCheck(b), []);
  assert.equal(new Set(rows.map(r => r['№'])).size, b.variants.length, 'строка на каждое исполнение');
  assert.equal(
    sum(rows, r => r['Кол-во']),
    b.parts.length,
    'число деталей',
  );
  assert.equal(
    sum(holes, h => h['Кол-во деталей']),
    T.drilled,
    'число отверстий',
  );
  assert.equal(
    sum(book['Вырезы'] || [], c => c['Кол-во деталей']),
    T.notches,
    'число вырезов',
  );
  assert.equal(book['Раскрой, справка'].length, b.parts.length, 'деталей на листах');

  const len = {};
  for (const r of rows) {
    const cut = { L: r['Длина готовая, мм'], W: r['Ширина готовая, мм'] };
    for (const side of ['верх', 'низ', 'лево', 'право']) {
      const k = Object.keys(WC.EDGE).find(e => e && WC.EDGE[e].s === r['Кромка ' + side]),
        along = /верх|низ/.test(side);
      if (!k) assert.equal(r['Кромка ' + side], 'нет');
      else len[k] = (len[k] || 0) + ((along ? r['Длина готовая, мм'] : r['Ширина готовая, мм']) * r['Кол-во']) / 1000;
      if (k) cut[along ? 'W' : 'L'] -= WC.EDGE[k].t;
    }
    assert.ok(near(cut.L, r['Длина пильная, мм (справочно)']), `№${r['№']}: пильная длина`);
    assert.ok(near(cut.W, r['Ширина пильная, мм (справочно)']), `№${r['№']}: пильная ширина`);
  }
  assert.deepEqual(
    Object.fromEntries(Object.entries(len).map(([k, m]) => [k, ceil(m * 10) / 10])),
    Object.fromEntries(T.edges.map(e => [e.k, e.m])),
    'метраж кромки',
  );
  assert.deepEqual(
    o.edges.map(e => [e.k, e.m, e.buy]),
    T.edges.map(e => [e.k, e.m, e.buy]),
  );

  const circles = sum(rows, r =>
    checkDxf(
      r,
      holes.filter(h => h['№'] === r['№']),
      files,
    ),
  );
  assert.ok(circles >= holes.filter(h => h['Где'].startsWith('сторона')).length, 'круги в DXF');
  const n = checkSides(b, rows);
  console.log(
    `верно  заказ, ниша ${b.p.niche}, состав ${[...b.p.drawers, b.p.walls, b.p.doors].join('.')}: деталей ${b.parts.length}, строк ${rows.length}, отверстий ${T.drilled}, сторон ${n}`,
  );
  return { b, sheets, T };
}

// другой состав: без ящиков, без дверей, без перегородки
checkOrder({ drawers: [0, 0], walls: 3 });
checkOrder({ drawers: [4, 1], walls: 2, doors: 0 });
checkOrder({ niche: 1500, drawers: [0, 0], walls: 0, doors: 0 });

const { b, sheets, T } = [1600, 1700, 1650].map(niche => checkOrder({ niche })).at(-1);

// отбор отверстий: пропущенные виды не попадают ни в книгу, ни в DXF
const part = Out.order(b, sheets, { keep: kind => kind !== 'hs' }),
  gone = T.holes.find(h => h.k === 'hs').qty;
assert.equal(part.drilled, T.drilled - gone);
assert.equal(part.skip.hs, gone);
assert.ok(!Out.cnc(part.b, sheets).some(([, body]) => body.includes('DRILL_D2_5_T10')));
assert.ok(!('Присадка' in readBook(Out.orderSheets(Out.order(b, sheets, { keep: () => false }), info))));

// сторона B: X отсчитывается от левого края перевернутой детали, как в файле _B
const v = b.variants.find(x => x.holes.some(h => h.f === 1 && !h.thru)),
  h = v.holes.find(x => x.f === 1 && !x.thru),
  turned = Out.order({ ...b, variants: [{ ...v, holes: [{ ...h, f: 2 }] }] }, { ...sheets, F: [], B: [], D: [], H: [] })
    .lines[0];
assert.deepEqual([turned.holes[0].face, turned.holes[0].x, turned.files.length], ['сторона B', WC.r1(v.L - h.u), 2]);

// причины не отправлять заказ
const big = { ...b, rows: b.rows.map(r => (r.n === 1 ? { ...r, cL: 3000 } : r)), errs: ['проверка', 'проверка'] };
assert.equal(Out.orderCheck(big).length, 2);
