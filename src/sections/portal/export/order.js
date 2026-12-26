/* Заказ в цех: окно с проверкой и архив из книги Excel, бланка для печати и DXF */
import { $ } from '../../../base/lib/dom.js';
import { esc, nf, pl } from '../../../base/lib/format.js';
import { WC } from '../../../core/calc/index.js';
import { Out } from '../../../core/out/index.js';
import { Verify } from '../../../core/verify/index.js';
import { saved } from '../survey/points.js';
import { state } from '../state.js';
import { inShop, ownWorks } from '../tabs/jobs.js';
import { supplier } from '../tabs/decor-row.js';
import { ASK } from '../tabs/spec-data.js';
import { fileName, ownName } from './file-name.js';
import { orderPage } from './order-print.js';
import { save } from './save.js';
import { loadExcel } from './table.js';

/* Работы, отмеченные "Сам" в закупке, в заказ не входят */
const build = () => {
  const own = ownWorks();
  return Out.order(state.b, state.sheets, {
    keep: inShop,
    notch: !own.some(j => j.id === 'notch'),
    own: own.map(j => [j.name, `${j.q} ${j.u}`]),
  });
};

function book(sheets) {
  const wb = XLSX.utils.book_new();
  for (const [name, rows, widths] of sheets) {
    const s = XLSX.utils.aoa_to_sheet(rows);
    s['!cols'] = widths.map(wch => ({ wch }));
    if (name !== 'Титул') s['!autofilter'] = { ref: s['!ref'] };
    XLSX.utils.book_append_sheet(wb, s, name);
  }
  return new Uint8Array(XLSX.write(wb, { type: 'array', bookType: 'xlsx', compression: true }));
}

function files() {
  const o = build(),
    name = ownName(),
    date = new Date().toLocaleDateString('ru-RU'),
    sheets = Out.orderSheets(o, { art: supplier, ask: ASK(), date, name });
  return [
    ['zakaz.xlsx', book(sheets)],
    ['zakaz-pechat.html', orderPage(o, sheets, name)],
    ...Out.cnc(o.b, o.sheets, name).map(([name, body]) => ['dxf/' + name, body]),
  ];
}

/* Предупреждения не запрещают скачать заказ */
function warnings(o) {
  const { niche } = Verify.survey(state.b.p, saved()),
    list = [];
  if (state.guest) list.push('Открыты размеры из чужой ссылки, а не ваши.');
  if (!niche) list.push('Обмер ниши не заполнен: ширина взята из проекта.');
  else if (niche !== state.b.p.niche)
    list.push(`По обмеру ширина ниши ${niche} мм, а в проекте ${state.b.p.niche} мм.`);
  if (state.T.cuts.some(c => c.own))
    list.push('В раскрое есть ваши обрезки. Привезите их в цех и до заказа спросите, примет ли он чужую плиту.');
  const left = Object.values(o.skip).reduce((a, n) => a + n, 0);
  if (left) list.push(`Без ${pl(left, 'отверстия', 'отверстий', 'отверстий')}: в "Закупке" выбрано "Сам".`);
  if (o.own.length)
    list.push('Вы делаете сами: ' + o.own.map(([name]) => name[0].toLowerCase() + name.slice(1)).join(', ') + '.');
  return list;
}

const li = list => list.map(t => `<li>${t}</li>`).join('');

function show() {
  const o = build(),
    stop = Out.orderCheck(state.b),
    ask = ASK(),
    name = ownName(),
    plates = f => state.T.cuts.reduce((a, c) => a + c[f], 0);
  $('odI').innerHTML = [
    ...(name ? [['Проект', esc(name)]] : []),
    ['Ниша', `${state.b.p.niche} мм`],
    ['Плиты', WC.countText(plates('sheets'), plates('own'))],
    ['Детали', `${o.pcs} шт., ${pl(o.lines.length, 'строка', 'строки', 'строк')}`],
    ['Кромка', `${nf(o.edges.reduce((a, e) => a + e.m, 0))} м`],
    ['Отверстия', `${o.drilled} шт.`],
  ]
    .map(([a, c]) => `<dt>${a}</dt><dd>${c}</dd>`)
    .join('');
  $('odE').innerHTML = stop.length
    ? `<b>Заказ не готов, исправьте размеры:</b><ul>${li(stop.slice(0, 5).map(esc))}</ul>${stop.length > 5 ? `<p>И еще ${stop.length - 5}.</p>` : ''}`
    : '';
  $('odW').innerHTML = li(warnings(o));
  $('odN').textContent = `Проверить до отправки: ${pl(ask.length, 'вопрос', 'вопроса', 'вопросов')}`;
  $('odQ').innerHTML = li(ask.map(x => `<b>${esc(x[0])}</b> ${esc(x[1])}`));
  $('odGo').disabled = stop.length > 0;
  $('odM').textContent = '';
  $('od').showModal();
}

async function download() {
  $('odM').textContent = 'Готовлю заказ...';
  try {
    await loadExcel();
    await save(fileName('garderob-zakaz.zip'), new Blob([Out.zip(files())]));
    $('odM').textContent = $('msg').textContent.replace(' Нажмите "Скопировать список".', '');
  } catch (e) {
    $('odM').textContent = 'Файл не собрался. Обновите страницу и попробуйте еще раз.';
  }
}

export function initOrder() {
  $('bOrd').onclick = show;
  $('odGo').onclick = download;
  $('odX').onclick = () => $('od').close();
  $('od').onclick = e => {
    if (e.target === $('od')) $('od').close();
  };
}
