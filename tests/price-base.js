/* База цен: чтение листа, загрузки на разные даты, цена на дату, поиск. Строки составлены для теста */
import assert from 'node:assert/strict';

const [major, minor] = process.versions.node.split('.').map(Number);
if (major < 22 || (major === 22 && minor < 13)) {
  console.log('База цен: проверка пропущена, node:sqlite есть с Node.js 22.13');
  process.exit(0);
}
const { parse, title } = await import('../tools/price-book.mjs'),
  { open, save } = await import('../tools/price-db.mjs'),
  { byCode, changes, history, loads, search } = await import('../tools/price-query.mjs');

/* Имя файла: дата и номер копии не создают новый список */
for (const f of ['Фасади Прайс KRONAS.xlsx', 'Фасади Прайс KRONAS (1).xlsx', 'Фасади Прайс KRONAS 01.02.27.xlsx'])
  assert.deepEqual(title(f), { list: 'Фасади', supplier: 'KRONAS' }, f);

const HEAD = [['Подробнее: '], [], ['Артикул', 'Назва', 'Ціна, грн.', 'Одиниця виміру'], ['', 'ЛДСП', '', '']];
const sheet = (...rows) => parse([...HEAD, ...rows]);

{
  const rows = sheet(
    ['001 ', ' Плита  біла', 10.5, 'лист'],
    ['', '', '', ''],
    ['', 'Скло', '', ''],
    ['', 'ПА-1', 0, ''],
  );
  assert.deepEqual(rows, [
    { code: '001', name: 'Плита біла', unit: 'лист', section: 'ЛДСП', price: 10.5 },
    { code: '', name: 'ПА-1', unit: '', section: 'Скло', price: null },
  ]);
  const jobs = parse([
    ['Послуга', 'Ціна, грн.'],
    ['Присадка', ''],
    ['Отвір', 6.2],
  ]);
  assert.deepEqual(jobs, [{ code: '', name: 'Отвір', unit: '', section: 'Присадка', price: 6.2 }]);
  assert.throws(() => parse([['Товар', 'Сума']]), /шапка/);
  assert.throws(() => sheet(['1', 'Плита', 'за запитом', 'лист']), /не число/);
  assert.throws(() => sheet(['1', 'Плита', '12 USD', 'лист']), /не в гривнах/);
}

const db = open(':memory:'),
  put = (date, ...rows) => {
    const file = `Плити Прайс KRONAS ${date}.xlsx`;
    return save(db, { ...title(file), file, bytes: Buffer.from(JSON.stringify(rows)), rows: sheet(...rows) }, date);
  },
  price = (art, date) => byCode(db, art, date)[0]?.price;

const first = [
  ['100', 'ЛДСП K537 Дуб 2800x2070x18', 100, 'лист'],
  ['200', 'ЛДСП Ваніль', 50, 'лист'],
  ['300', 'Крайка біла', 0, 'м.п.'],
];
assert.equal(put('2026-12-25', ...first).empty, 1);

/* Тот же файл в другой день не дает старым ценам новую дату */
assert.deepEqual(put('2026-12-30', ...first), { same: '2026-12-25' });
assert.equal(loads(db).length, 1);

/* Новая цена действует с новой даты, прежняя остается на прежней */
put('2027-02-01', ['100', 'ЛДСП K537 Дуб Бароко 2800x2070x18', 120, 'лист'], ['300', 'Крайка біла', 7, 'м.п.']);
assert.equal(price('100'), 120);
assert.equal(price('100', '2027-01-31'), 100);
assert.equal(price('100', '2026-12-24'), undefined);
assert.equal(byCode(db, '100')[0].since, '2027-02-01');
assert.equal(byCode(db, '100')[0].name, 'ЛДСП K537 Дуб Бароко 2800x2070x18');

/* Товар, которого нет в новом прайсе, остается с последней известной ценой и пометкой */
assert.deepEqual([price('200'), byCode(db, '200')[0].gone, byCode(db, '200')[0].date], [50, 1, '2026-12-25']);
{
  const [c] = changes(db);
  assert.deepEqual([c.changed.length, c.added.length, c.gone.map(r => r.code)], [2, 0, ['200']]);
}

/* Загрузка задним числом не меняет цены следующих дат, цена без изменений сохраняет дату начала */
put('2027-01-10', ['100', 'ЛДСП K537', 110, 'лист']);
put('2027-03-01', ['100', 'ЛДСП K537 Дуб', 120, 'лист'], ['200', 'ЛДСП Ваніль', 50, 'лист']);
const { id } = byCode(db, '100')[0];
assert.deepEqual(
  history(db, id).map(h => [h.date, h.price]),
  [
    ['2026-12-25', 100],
    ['2027-01-10', 110],
    ['2027-02-01', 120],
  ],
);

/* Повтор на ту же дату заменяет загрузку, повтор артикула с другой ценой попадает в clash */
const again = put('2027-03-01', ['100', 'ЛДСП K537 Дуб', 130, 'лист'], ['100', 'ЛДСП K537', 131, 'лист']);
assert.deepEqual([again.replaced, again.clash.length, price('100'), loads(db).length], [true, 1, 130, 4]);

/* Поиск: кириллица и латиница, пробелы в размере, прежнее название, часть артикула */
for (const q of ['лдсп к537', 'K537 2800 х 2070', 'бароко', '100']) assert.equal(search(db, q).rows[0]?.code, '100', q);
assert.equal(search(db, 'к537', { list: 'фасади' }).total, 0);
assert.equal(search(db, ' ').total, 0);
db.close();
console.log('База цен: загрузки, даты и поиск верны');
