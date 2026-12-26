/* Раздел "Раскрой" */
import { WC } from '../../../core/calc/index.js';
import { Draw } from '../../../view/draw/index.js';
import { $ } from '../../../base/lib/dom.js';
import { esc, pl, nf, f1 } from '../../../base/lib/format.js';
import { SH } from '../base.js';
import { kS, press } from '../marks.js';
import { offcuts } from '../offcut/view.js';
import { show3d } from '../model/groups.js';
import { go } from '../links/route.js';
import { state } from '../state.js';
import { initRest, rest, restMarks } from './rest.js';
import { Shop } from '../../shop/index.js';
import { Store } from '../../../base/store/index.js';

export function drawSheet() {
  const L = SH();
  state.curS = Math.max(0, Math.min(state.curS, L.length - 1));
  const { k, s } = L[state.curS],
    m = WC.size(s, k),
    trim = WC.trims(s);
  $('sheets').innerHTML = L.map(
    (q, n) =>
      `<button data-s="${n}" aria-pressed="${n === state.curS}"><i class="sw m-${q.k}"></i><span>${esc(WC.sheetName(q))}<small>${WC.size(q.s, q.k).L} x ${WC.size(q.s, q.k).W} мм, ${pl(q.s.cuts.length, 'рез', 'реза', 'резов')}</small></span><i>${Store.has(kS(q)) ? 'распилен' : Math.round(q.s.used * 100) + ' %'}</i></button>`,
  ).join('');
  $('sheet').innerHTML =
    `<svg viewBox="-6 -6 ${m.L + 12} ${m.W + 12}" preserveAspectRatio="xMinYMin"${s.piece ? ' data-own="1"' : ''} role="img" aria-label="Раскрой ${esc(WC.sheetName(L[state.curS]))}">${Draw.sheet(s, k, { order: state.order, hot: state.hot, under: restMarks(s) })}</svg>`;
  $('sheetT').textContent = WC.sheetName(L[state.curS]);
  $('sheetI').textContent =
    `${WC.MAT[k].name}, ${s.piece ? 'свой обрезок ' : ''}${m.L} x ${m.W} мм. Занято ${Math.round(s.used * 100)} %, ${pl(s.cuts.length, 'рез', 'реза', 'резов')} (${nf(s.len)} м), ${trim ? `из них ${trim} на обрезку края` : 'край не обрезается'}.` +
    (s.rest[0] ? ` Крупный остаток ${Math.floor(s.rest[0].w)} x ${Math.floor(s.rest[0].h)} мм.` : '');
  press('kCut', kS(L[state.curS]), 'Отметить: распилен', 'Лист распилен');
  $('b3dS').hidden = !state.hot;
  const c = {};
  s.put.forEach(q => (c[q.n] = (c[q.n] || 0) + 1));
  $('sheetL').innerHTML = Object.keys(c)
    .map(n => {
      const r = state.b.rows[n - 1];
      return `<button data-n="${n}" aria-pressed="${+n === state.hot}"><b>${n}</b><span>${esc(r.name)}<small>${f1(r.cL)} x ${f1(r.cW)}</small></span><i>${c[n]} шт.</i></button>`;
    })
    .join('');
  rest();
  offcuts();
}

export function initCut() {
  initRest(drawSheet);
  $('sheets').onclick = e => {
    const x = e.target.closest('[data-s]');
    if (x) {
      state.curS = +x.dataset.s;
      state.hot = 0;
      drawSheet();
    }
  };
  $('sheet').onclick = $('sheetL').onclick = e => {
    const x = e.target.closest('[data-n]');
    if (x) {
      state.hot = state.hot === +x.dataset.n ? 0 : +x.dataset.n;
      drawSheet();
    }
  };
  $('bOrder').onclick = e => {
    state.order = !state.order;
    e.target.setAttribute('aria-pressed', state.order);
    drawSheet();
  };
  $('kCut').onclick = () => {
    const k = kS(SH()[state.curS]);
    Store.set(k, !Store.has(k));
  };
  $('b3dS').onclick = () => {
    show3d(state.hot);
    go('model');
  };
  $('bShop').onclick = () => Shop.open(state.curS);
}
