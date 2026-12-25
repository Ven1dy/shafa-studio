/* Страницы: деталь с картой отверстий */
import { mkb, seal } from './blocks.js';
import { state } from '../state.js';
import { loc, svg } from './svg.js';
import { WC } from '../../../core/calc/index.js';
import { col } from '../../../view/draw/colors.js';
import { Draw } from '../../../view/draw/index.js';
import { esc, f1 } from '../../../base/lib/format.js';

export function partBlock(v) {
  const r = v.row,
    e = r.e.map(x => WC.EDGE[x].s),
    two = v.holes.some(h => h.f === 2);
  const key = state.D.key && (v.holes.length || v.cut.length) ? state.D.key.drill(v) : '',
    pg = state.lst[v.n] || [];
  return `<div class="bk pb" data-v="${state.D.b.variants.indexOf(v)}" data-no="${v.n}"><h4><span>№${v.key} ${esc(v.name)}${v.tag ? ', ' + v.tag : ''}</span>${pg.length ? `<em>раскрой: стр. ${pg.map(p => `<a data-go="${p}">${p}</a>`).join(', ')}</em>` : ''}${mkb(key, 'Просверлено')}</h4><div class="prt"><div><div class="loc">${loc(v)}</div><table>${[
    ['Размер', `${f1(v.L)} x ${f1(v.W)} x ${v.mat === 'H' ? 3 : 18}`],
    ['Плита', `${WC.MAT[v.mat].short}, ${v.qty} шт.`],
    ['Кромка', r.e.some(x => x) ? `Д ${e[0]} / ${e[1]}, Ш ${e[2]} / ${e[3]}` : 'нет'],
  ]
    .map(x => `<tr><td>${x[0]}</td><td>${esc(x[1])}</td></tr>`)
    .join('')}</table></div><div><div class="plan">${(two ? [1, 2] : [1])
    .map(f => {
      const d = Draw.part(v, f, { k: 1.25 });
      return (
        (two ? `<div>${f === 1 ? 'Лицо' : 'Оборот, перевернуть слева направо'}</div>` : '') +
        svg(`0 0 ${d.box[0]} ${d.box[1]}`, d.h, 'max-height:300px')
      );
    })
    .join('')}</div>
<div class="hl">${
    state.D.groups(v)
      .map(
        ({ h, l }) =>
          `<div><span class="dot" style="background:${col(h.kind)}"></span><b>${WC.KIND[h.kind].n}</b> Ø${f1(h.d)} x ${h.thru ? 'насквозь' : f1(h.t)}, ${esc(state.D.where(v, h))}: ${l.map(p => f1(p[0]) + ';' + f1(p[1])).join('&ensp;')}</div>`,
      )
      .join('') || 'Без сверления.'
  }${v.cut.length ? `<div><b>Вырезы</b> ${v.cut.map(c => `${f1(c.w)} x ${f1(c.h)} от X ${f1(c.u)}, Y ${f1(c.v)}`).join('; ')}</div>` : ''}${r.note ? `<div>${esc(r.note)}</div>` : ''}</div></div></div>${seal(key, 'Просверлено')}</div>`;
}
