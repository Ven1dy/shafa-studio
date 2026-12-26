/* Сборка альбома: порядок страниц и содержание */
import { done } from '../config.js';
import { schemes } from './hardware.js';
import { firstPages, materialPages, sheetPages, partPages } from './sections.js';
import { stepPages, checkPages } from './steps.js';
import { views } from './views.js';
import { state } from '../state.js';
import { locDefs } from './svg.js';
import { MK } from '../../../core/calc/constants.js';
import { esc } from '../../../base/lib/format.js';

/* Подпись внизу страницы */
const foot = niche => (state.name ? `${esc(state.name)}, ниша ${niche} мм` : `Гардероб в нишу ${niche} мм`);

export function make() {
  state.pages = [];
  const { b, sheets, T } = state.D,
    S = MK.flatMap(k => sheets[k].map((s, i) => ({ k, i, s }))),
    n = T.cuts.reduce((a, c) => a + c.cuts, 0);
  locDefs();
  const im = (u, h) =>
    u
      ? `<img src="${u}" alt="" style="display:block;width:100%;height:${h}px;object-fit:cover">`
      : '<p>3D в этом браузере недоступно.</p>';
  firstPages(b, T, S, im);
  views();
  materialPages(T);
  sheetPages(b, S);
  const part = partPages(b);
  schemes();
  stepPages(im);
  checkPages();
  done.a = {
    pages: state.pages,
    part,
    html: state.pages
      .map((p, i) =>
        p.cover
          ? `<article class="pg cover">${p.html}</article>`
          : `<article class="pg${i % 2 ? '' : ' odd'}"><div class="ph">${p.sec && !p.title.startsWith(p.sec) ? p.sec + ': ' : ''}${esc(p.title)}</div>${p.sec ? `<div class="tab">${p.sec}</div>` : ''}${p.html}<div class="pf"><span>${i + 1}</span><span>${foot(b.p.niche)}</span></div></article>`,
      )
      .join(''),
  };
}
