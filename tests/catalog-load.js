/* Прайс из файла и каталог цен: сопоставление с товарами, отметки, запись. Строки прайса составлены для теста */
import assert from 'node:assert/strict';

globalThis.window = {};
const { Store } = await import('../src/base/store/index.js');
const { Price } = await import('../src/core/price/index.js');
const { goods } = await import('../src/sections/portal/catalog/goods.js');
const { wants } = await import('../src/sections/portal/catalog/load-want.js');
const { choose, match, recheck, transfer } = await import('../src/sections/portal/catalog/load-work.js');
const { catalogPrice, ensureFix, fixed, ownRate, setRate } = await import('../src/sections/portal/catalog/rates.js');
const { createProject } = await import('../src/sections/portal/projects/list.js');
const MANUAL = 'вписана вручную';

/* Что искать: вид, размер листа и единица есть у каждого товара, где они нужны для сравнения */
const want = wants(),
  all = goods().map(g => [g, want(g)]);
for (const [g, w] of all) {
  if (g.group === 'Плиты') {
    assert.ok(['dsp', 'hdf'].includes(w.t.kind), g.name);
    assert.ok(w.t.sheet?.[0] >= 2750 && w.t.sheet[1] >= 1830, 'лист: ' + g.name);
    assert.ok(w.t.thick === (w.t.kind === 'hdf' ? 3 : 18), 'толщина: ' + g.name);
  }
  if (g.group === 'Кромка') assert.ok(w.t.kind === 'edge' && w.t.thick && w.t.width, 'сечение: ' + g.name);
  /* цена в единице товара не пересчитывается: единица понятна сопоставлению */
  const [r] = Price.items(
    {
      name: '',
      rows: [
        ['Назва', 'Од.', 'Ціна'],
        ['Товар', g.unit, 7],
      ],
    },
    { cols: { art: -1, code: -1, name: 0, unit: 1, price: 2 }, start: 1, titles: [], prices: [2] },
  );
  assert.equal(Price.judge(w, r).p, 7, `единица ${g.unit}: ${g.name}`);
}
assert.equal(all.find(([g]) => g.key === 'a66984')[1].name, 'Саморез GIFF 3,5x16', 'общий товар двух строк сметы');
assert.equal(all.find(([g]) => g.key === 'a76770')[1].name, 'MAAG 244 антрацит 22x2, PVC', 'артикул аналога');
assert.equal(all.find(([g]) => g.key === 'job-cut')[1].job, true);

/* Прайс */
const rows = [
    ['Артикул', 'Назва', 'Од.', 'Ціна'],
    [137867, 'ДСП Kronospan 1301 PE Ваніль 2800х2070х18', 'лист', 2050],
    [137944, 'ДСП Kronospan K537 RW Дуб Барокко Рістретто 2800х2070х18', 'лист', 4000],
    ['01406', 'ДСП Egger W908 ST2 Білий базовий 2800х2070х18', 'м2', 400],
    [76770, 'Крайка PVC 22х2,0 244 антрацит (MAAG)', 'м', 25],
    [26206, 'Крайка PVC 22х2,0 202-B чорна кірка (MAAG)', 'м', 24.67],
    [101454, 'Крайка ABS 23х2,0 98522 чорна (Rehau)', 'м', 37.73],
    [101455, 'Крайка PVC 22х2,0 203 світло-сіра (MAAG)', 'м', 30],
    [107629, 'Плінтус Egger U702 Кашемір сірий L4100', 'шт', 982],
    [26233, 'Крайка ПВХ 22х2,0 201-G біла MAAG', 'м', 26],
    [900001, 'Саморіз 4,0х14 цинк', 'шт', 0.4],
    [900002, 'Ручка профільна LENTIS 1180/1200 чорна матова', 'шт', 700],
  ],
  open = (name = 'прайс.xlsx') => {
    const tabs = [{ name: 'Лист', rows }],
      work = { name, tabs, maps: tabs.map(s => Price.detect(s.rows)), board: '' };
    match(work);
    return work;
  },
  pairOf = (work, key) => work.pairs.find(p => p.x.key === key);
setRate('a137944', 3900, MANUAL);
Store.open(createProject({ name: 'Проверка' }));
ensureFix();
const before = Store.get('fix');

let work = open();
assert.equal(work.pairs.length, goods().length);
assert.deepEqual([pairOf(work, 'a137867').on, pairOf(work, 'a137867').r.p], [true, 2050]);
assert.equal(pairOf(work, 'a26233').on, true);
/* вписанная вручную цена сама не отмечается, хотя совпадение уверенное */
assert.deepEqual(
  [pairOf(work, 'a137944').r.sure, pairOf(work, 'a137944').on, pairOf(work, 'a137944').own],
  [true, false, 3900],
);
/* аналог сравнивается по своему артикулу, строка с другим артикулом сама не отмечается */
assert.deepEqual([pairOf(work, 'a76770').on, pairOf(work, 'a76770').r.p], [true, 25]);
assert.deepEqual([pairOf(work, 'a26206').on, pairOf(work, 'a26206').r.p], [true, 24.67]);
assert.deepEqual([pairOf(work, 'a26207').on, pairOf(work, 'a26207').r.p], [false, 30]);
assert.equal(pairOf(work, 'a50527').r, null, 'плинтус вместо плиты');
/* пересчет из м2 требует проверки */
assert.deepEqual([pairOf(work, 'a01406').r.p, pairOf(work, 'a01406').on], [2318.4, false]);
assert.equal(pairOf(work, 'a139057').r, null, 'в прайсе этой плиты нет');

/* Цена вписана вручную, пока файл открыт */
assert.equal(recheck(work), false);
setRate('a26233', 25, MANUAL);
assert.equal(recheck(work), true);
assert.deepEqual([pairOf(work, 'a26233').on, pairOf(work, 'a26233').own], [false, 25]);

/* Перенос: одна запись хранилища, только отмеченные товары */
const handle = pairOf(work, 'hw-handle');
choose(
  handle,
  work.list.find(i => i.p === 700),
);
assert.equal(handle.on, true, 'строка выбрана пользователем');
let calls = 0;
Store.on(() => calls++);
assert.deepEqual(transfer(work), { count: 5, other: 4 });
assert.equal(calls, 1, 'подписчики вызваны один раз');
assert.equal(ownRate('a137867').p, 2050);
assert.match(ownRate('a137867').src, /^прайс\.xlsx: ДСП Kronospan 1301 .*, арт\. 137867$/);
assert.match(ownRate('a137867').date, /^\d{4}-\d\d-\d\d$/);
assert.equal(catalogPrice('hw-handle'), 700);
assert.deepEqual([ownRate('a137944').src, ownRate('a26233').src], [MANUAL, MANUAL], 'не отмечены - не изменены');
assert.equal(ownRate('a01406'), null);
assert.equal(ownRate('a26206'), null, 'цена равна прайсу в коде: своей записи нет');
assert.equal(Store.get('fix'), before, 'цены проекта прежние');
assert.equal(fixed().rates.a137867, 1919);
assert.equal(Store.has('pfile') || Store.get('pfile') !== undefined, false, 'в проект файл не записывается');

/* Отметка заменяет ручную цену, источник не длиннее 200 знаков */
work = open('п'.repeat(300) + '.xlsx');
for (const p of work.pairs) p.on = p.x.key === 'a137944';
assert.deepEqual(transfer(work), { count: 1, other: 1 });
assert.equal(ownRate('a137944').p, 4000);
assert.ok(ownRate('a137944').src.length <= 200 && ownRate('a137944').src.includes('K537'));
console.log('верно  прайс из файла в каталог: сопоставление, отметки, запись');
