/* Остатки листов в разделе "Раскрой": список, выбор применения, отметки другой раскладки */
import { MK } from '../../../core/calc/constants.js';
import { WC } from '../../../core/calc/index.js';
import { $ } from '../../../base/lib/dom.js';
import { esc, nf, pl } from '../../../base/lib/format.js';
import { SH } from '../base.js';
import { isFirst, stale } from '../keep.js';
import { state } from '../state.js';
import { mon, price } from './buy.js';
import { KEEP, detail, mark, numbers, orderText, row } from './rest-view.js';
import { why } from './rest-why.js';
import { Store } from '../../../base/store/index.js';

let from = null; // state.sheets, по которым посчитан список
let list = []; // остатки от крупного к мелкому: материал k, лист i, номер на листе j, прямоугольник f
let less = []; // число листов по материалам, WC.fewer
let sel = null; // выбранный остаток из list
let uses = new Map(); // выбранное применение каждого остатка
let said = '';

// по умолчанию из остатка вырезаются запасные детали, без них он хранится целиком
const useOf = x => uses.get(x) || (x.uses[0].id === 'spare' ? x.uses[0] : KEEP);
const chosen = () => list.filter(x => useOf(x) !== KEEP);
// у замены плиты id строки закупки дополнен декором: mat-F-w908
const sheetPrice = k => {
  const x = state.BUY.find(q => `${q.id}-`.startsWith(`mat-${k}-`));
  return x ? price(x) : 0;
};
const old = () => (state.guest ? [] : stale());

/* Контуры остатков листа, у выбранного показаны детали */
export const restMarks = s =>
  s.rest.map((f, j) => mark(f, j, from === state.sheets && sel && sel.f === f ? useOf(sel) : null)).join('');

function count() {
  if (from === state.sheets) return;
  from = state.sheets;
  list = MK.flatMap(k => WC.spares(state.b.rows, state.sheets[k], k))
    .map(x => ({ ...x, uses: [...x.uses, KEEP] }))
    .sort((a, b) => b.f.w * b.f.h - a.f.w * a.f.h);
  const buy = WC.boughtOnly(state.b.rows, state.sheets);
  less = WC.fewer(buy.rows, buy.sheets).filter(x => x.n > 1);
  sel = null;
  uses = new Map();
  said = '';
}

function totals() {
  const all = SH(),
    square = q => WC.size(q.s, q.k).L * WC.size(q.s, q.k).W,
    area = all.reduce((a, q) => a + square(q), 0),
    used = all.reduce((a, q) => a + square(q) * q.s.used, 0),
    left = list.reduce((a, x) => a + x.f.w * x.f.h, 0),
    cost = list.reduce((a, x) => a + x.part * sheetPrice(x.k), 0);
  return numbers([
    [nf(left / 1e6) + ' м²', `пригодные остатки, ${list.length} шт.`],
    ...(cost ? [[mon(cost), 'их доля в цене листов']] : []),
    [Math.round((1 - used / area) * 100) + ' %', 'не занято деталями'],
    [Math.round((1 - (used + left) / area) * 100) + ' %', 'пропилы, обрезка и мелкие обрезки'],
  ]);
}

function notes() {
  const kept = MK.filter(isFirst).map(k => WC.MAT[k].short),
    lost = old();
  return (
    (kept.length
      ? `<p class="rnote">${esc(kept.join(', '))}: показан прежний раскрой, потому что по нему уже отмечен распиленный лист. Новый раскрой появится, если снять отметку и обновить страницу.</p>`
      : '') +
    (lost.length
      ? `<div class="rnote"><p>Распиленными отмечены листы другой раскладки: ${esc(lost.map(x => `${WC.MAT[x.k].short}, ${x.name}`).join('; '))}. Показанный раскрой к ним не подходит. Если листы действительно распилены, верните прежние размеры, плиты и список своих обрезков.</p><button data-old="1">Удалить эти отметки</button></div>`
      : '')
  );
}

export function rest() {
  if ($('p-cut').hidden) return; // список считается при открытии раздела, пересчет размеров от него не замедляется
  count();
  $('cRest').innerHTML =
    `${notes()}<h3>Остатки листов</h3><div class="nums cap">${totals()}</div>` +
    (list.length
      ? `<p class="mut small">Прямоугольники, у которых обе стороны больше 250 мм. Нажмите на остаток, чтобы увидеть, что из него вырезать.</p><div class="list">${list
          .map(
            (x, n) =>
              row(x, n, x === sel, x.part * sheetPrice(x.k) ? mon(x.part * sheetPrice(x.k)) : '') +
              (x === sel ? detail(x, useOf(x)) : ''),
          )
          .join('')}</div>`
      : '<p>Остатков, у которых обе стороны больше 250 мм, нет.</p>') +
    (chosen().length
      ? `<div class="row"><button data-copy="1">Скопировать список "Вырежьте дополнительно"</button><span role="status" class="mut">${said}</span></div><p class="mut small">В список входит выбранное применение каждого остатка. Детали проекта и их номера не меняются.</p>`
      : '') +
    (less.length
      ? `<h3>Можно ли купить меньше листов</h3>${state.T.cuts.some(c => c.own) ? '<p class="mut small">Детали, которые вырезаются из ваших обрезков, в этот расчет не входят.</p>' : ''}${less.map(x => why(x, state.b.rows, state.sheets, sheetPrice(x.k))).join('')}`
      : '');
}

async function copy() {
  try {
    await navigator.clipboard.writeText(orderText(chosen(), useOf));
    said = `Скопировано: ${pl(chosen().length, 'остаток', 'остатка', 'остатков')}.`;
  } catch (e) {
    said = 'Браузер не разрешил скопировать.';
  }
  rest();
}

/* draw - перерисовка листа вместе с этим списком */
export function initRest(draw) {
  const choose = x => {
    sel = x === sel ? null : x;
    if (sel) state.curS = SH().findIndex(q => q.k === x.k && q.i === x.i);
    draw();
  };
  $('cRest').addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    const d = b.dataset;
    if (d.x) choose(list[d.x]);
    if (d.u) {
      uses.set(sel, sel.uses[d.u]);
      draw();
    }
    if (d.go) $('sheetT').scrollIntoView({ block: 'start' });
    if (d.copy) copy();
    if (d.old) old().forEach(x => Store.set(x.key, null));
  });
  $('sheet').addEventListener('click', e => {
    const g = e.target.closest('[data-r]'),
      q = SH()[state.curS];
    if (g) choose(list.find(x => x.f === q.s.rest[g.dataset.r]));
  });
  new IntersectionObserver(l => {
    if (l.some(x => x.isIntersecting)) from === state.sheets ? rest() : draw();
  }).observe($('p-cut'));
}
