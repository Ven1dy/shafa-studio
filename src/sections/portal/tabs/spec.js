/* Раздел "Детализация" */
import { MK } from '../../../core/calc/constants.js';
import { WC } from '../../../core/calc/index.js';
import { col } from '../../../view/draw/colors.js';
import { $ } from '../../../base/lib/dom.js';
import { esc, nf, pl, f1 } from '../../../base/lib/format.js';
import { DEC, ASK } from './spec-data.js';
import { state } from '../state.js';

const li = a => a.map(x => `<li><b>${esc(x[0])}</b> ${esc(x[1])}</li>`).join('');

const HD = ['№', 'Деталь', 'Готовый, мм', 'Пильный, мм', 'Кол-во', 'Кромка по длине', 'Кромка по ширине', 'Примечание'];

const tr = a => `<tr>${a.map((x, i) => `<td${i ? ' class="r"' : ''}>${esc(x)}</td>`).join('')}</tr>`;

// итоги раздела: число листов, своих обрезков и резов приходит из spec, оно же выводится в подписи раскроя
function numbers(sheetCount, ownCount, cutCount) {
  const lC = state.T.cuts.reduce((a, c) => a + c.len, 0),
    eM = state.T.edges.reduce((a, e) => a + e.m, 0);
  return [
    [sheetCount, 'листов'],
    ...(ownCount ? [[ownCount, 'своих обрезков']] : []),
    [state.T.pcs, 'деталей'],
    [cutCount, `резов, ${nf(lC, 0)} м`],
    [nf(eM, 0), 'метров кромки'],
    [state.T.drilled, 'отверстий'],
    [state.T.cuts.reduce((a, c) => a + c.kg, 0).toFixed(0), 'кг деталей'],
  ]
    .map(x => `<div><b>${x[0]}</b>${x[1]}</div>`)
    .join('');
}

const materialCards = () =>
  state.T.cuts
    .map(
      c =>
        `<div><div class="pic m-${c.k}"></div><b>${esc(WC.MAT[c.k].name)}</b><span class="mut">${WC.MAT[c.k].use}</span><table>${[
          ['Листов ' + WC.MAT[c.k].L + ' x ' + WC.MAT[c.k].W, c.sheets],
          ...(c.own ? [['Своих обрезков', c.own]] : []),
          ['Площадь деталей', nf(c.area) + ' м²'],
          ['Занято', Math.round(c.used * 100) + ' %'],
          ['Резов', `${c.cuts}, ${nf(c.len)} м`],
          ['Вес деталей', nf(c.kg, 0) + ' кг'],
        ]
          .map(x => `<tr><td>${x[0]}</td><td>${x[1]}</td></tr>`)
          .join('')}</table></div>`,
    )
    .join('');

const holeRows = () =>
  state.T.holes
    .map(
      h =>
        `<tr><td><span class="dot" style="background:${col(h.k)}"></span>${h.n}</td><td class="r">${f1(h.d)} x ${h.t ? f1(h.t) : 'насквозь'}</td><td class="r">${h.qty}</td></tr>`,
    )
    .join('') +
  (state.T.notches
    ? `<tr><td>Вырез под петлю</td><td class="r">75 x 80</td><td class="r">${state.T.notches}</td></tr>`
    : '');

const hardwareRows = () =>
  state.HARD.map(
    h =>
      `<tr>${h
        .slice(0, 3)
        .map((x, i) => `<td data-l="${['Позиция', 'Нужно', 'Зачем'][i]}">${esc(x)}</td>`)
        .join('')}</tr>`,
  ).join('');

// таблица деталей на каждый материал из MK
const partTables = () =>
  MK.map(
    k =>
      `<h3>${esc(WC.MAT[k].name)}</h3><table class="stack"><thead><tr>${HD.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${state.b.rows
        .filter(r => r.mat === k)
        .map(r => {
          const e = r.e.map(x => WC.EDGE[x].s);
          return `<tr data-n="${r.n}">${[r.n, r.name, `${f1(r.L)} x ${f1(r.W)}`, `${f1(r.cL)} x ${f1(r.cW)}`, r.qty, e[0] + ' / ' + e[1], e[2] + ' / ' + e[3], r.note].map((x, i) => `<td data-l="${HD[i]}"${i > 1 && i < 7 ? ' class="r"' : ''}>${esc(x)}</td>`).join('')}</tr>`;
        })
        .join('')}</tbody></table>`,
  ).join('');

export function spec() {
  const nS = state.T.cuts.reduce((a, c) => a + c.sheets, 0),
    nO = state.T.cuts.reduce((a, c) => a + c.own, 0),
    nC = state.T.cuts.reduce((a, c) => a + c.cuts, 0);
  $('nums').innerHTML = numbers(nS, nO, nC);
  $('cutsum').textContent =
    `${WC.countText(nS, nO)}, ${pl(nC, 'рез', 'реза', 'резов')}, пропил 4 мм. Цифра в круге: номер реза.`;
  $('holesum').textContent =
    `${pl(state.T.drilled, 'отверстие', 'отверстия', 'отверстий')}${state.T.notches ? ` и ${pl(state.T.notches, 'вырез', 'выреза', 'вырезов')}` : ''} на ${state.T.pcs} деталях.`;
  $('mats').innerHTML = materialCards();
  $('cutnote').textContent =
    'Резы посчитаны по одному листу за проход, вместе с обрезкой края. Вес при плотности ДСП 680 и ХДФ 850 кг/м³.';
  $('tedge').tBodies[0].innerHTML = state.T.edges.map(e => tr([e.name, nf(e.m), e.buy])).join('');
  $('thole').tBodies[0].innerHTML = holeRows();
  $('thard').tBodies[0].innerHTML = hardwareRows();
  $('tabs').innerHTML = partTables();
  $('dec').innerHTML = li(DEC());
  $('ask').innerHTML = li(ASK());
}
