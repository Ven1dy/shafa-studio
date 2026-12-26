/* Прайс услуг и каталог цен: распил, кромкование, присадка. Строки прайса составлены для теста */
import assert from 'node:assert/strict';

globalThis.window = {};
const { Price } = await import('../src/core/price/index.js');
const { match } = await import('../src/sections/portal/catalog/load-work.js');

/* Прайс услуг: колонки единиц нет, поэтому работы предлагаются без отметки. Цены и порядок строк придуманы */
const jobs = rows => {
  const tabs = [{ name: '', rows }],
    services = { name: 'услуги.xlsx', tabs, maps: tabs.map(s => Price.detect(s.rows)), board: '' };
  match(services);
  return Object.fromEntries(
    services.pairs.filter(p => p.x.group === 'Работы').map(p => [p.x.key, p.r && [p.r.p, p.on, p.r.item.name]]),
  );
};
const price = [
  ['Порізка крайки ПВХ', 15],
  ['Порізка ДСП, МДФ, OSB 22-50 мм', 36],
  ['Порізка ДСП, МДФ, OSB', 21],
  ['Порізка ДВП', 13],
  ['Крайкування глянцевих панелей (прозорий клей EVA)', 60],
  ['Крайкування ПУР клеєм стільниць (білий клей)', 108],
  ['Крайкування ПУР клеєм прямолінійне (білий клей)', 48],
  ['Крайкування криволінійне (EVA)', 78],
  ['Присадка під петлі (Компакт-плита)', 67],
  ['Присадка під петлі', 18],
  ['Свердління отворів (Компакт-плита)', 66],
  ['Отвір', 7],
];
const found = jobs([['Послуга', 'Ціна, грн.'], ...price]);
assert.deepEqual(found, {
  'job-cut': [21, false, 'Порізка ДСП, МДФ, OSB'],
  'job-cut-H': [13, false, 'Порізка ДВП'],
  'job-edge': [48, false, 'Крайкування ПУР клеєм прямолінійне (білий клей)'],
  'job-hole': [7, false, 'Отвір'],
  'job-hole-cup': [18, false, 'Присадка під петлі'],
  'job-notch': null,
});
/* товары с похожими словами и работы другого смысла не предлагаются */
const other = jobs([
  ['Послуга', 'Ціна, грн.'],
  ['Пильне полотно, швидке розпилювання: фанера, ДВП', 12],
  ['Болт стяжки MINIFIX, глибина свердління 24 мм', 6],
  ['Порізка рамкового профілю', 20],
  ['Крайка PVC 22х2,0 біла', 47],
]);
assert.deepEqual(Object.values(other), [null, null, null, null, null, null]);
assert.equal(
  jobs([
    ['Послуга', 'Ціна, грн.'],
    ['Присадка під петлі', 18],
  ])['job-hole'],
  null,
);
assert.equal(
  jobs([
    ['Послуга', 'Ціна, грн.'],
    ['Отвір', 7],
  ])['job-hole-cup'],
  null,
);
console.log('верно  прайс услуг в каталог: работы предлагаются без отметки');
