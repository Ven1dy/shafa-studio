/* Бирки: 24 на лист, 70 x 37 мм, в порядке раскроя */
import { done } from '../config.js';
import { state } from '../state.js';
import { MK } from '../../../core/calc/constants.js';
import { WC } from '../../../core/calc/index.js';
import { esc, f1 } from '../../../base/lib/format.js';
import { Link } from '../../../base/link/index.js';

/* Бирки: 24 на лист, 70 x 37 мм, в порядке раскроя */
export function labels() {
  const { b, sheets } = state.D,
    J = WC.json(b).parts,
    q = {},
    out = [],
    g = [];
  b.variants.forEach(v => v.ids.forEach(i => (q[v.n] = q[v.n] || []).push({ v, i })));
  for (const n in q) q[n].k = 0;
  for (const k of MK)
    sheets[k].forEach((s, i) => {
      g.push({ t: WC.sheetName({ k, i, s }), at: out.length });
      s.put
        .slice()
        .sort((a, c) => a.done - c.done)
        .forEach(p => {
          const l = q[p.n],
            x = l[l.k++];
          out.push(Object.assign({ on: WC.sheetName({ k, i, s }), of: l.length, no: l.k }, x));
        });
    });
  // название занимает не больше двух строк: высота бирки 37 мм
  const project = state.name
    ? `<span style="display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden;overflow-wrap:anywhere;font-weight:600">${esc(state.name)}</span>`
    : '';
  const code = {},
    one = ({ v, i, on, of, no }) => {
      const w = 58,
        h = Math.max(14, Math.min(40, (w * v.W) / v.L)),
        Q = code[v.key] || (code[v.key] = Link.svg(state.D.link(v.key), 0, 'M')),
        E = v.E,
        ln = (e, a) => (e ? `<path d="${a}" stroke="#111" stroke-width="${WC.EDGE[e].t >= 2 ? 4.5 : 1.8}"/>` : ''),
        ed = [...new Set(E.filter(Boolean))].map(e => WC.EDGE[e].s).join(', ');
      return `<div class="lb"><div class="ln">${v.key}</div><div class="lt"><b>${esc((/^(верх|низ|перед|зад)$/.test(v.tag) ? J[i].name.replace(/верх и низ( \d+)?|перед и зад/, v.tag) : J[i].name).replace(/ \([^)]*\)/, ''))}</b><span class="lz">${f1(v.L)} x ${f1(v.W)}</span></div><div class="lq"><svg viewBox="-4 -4 ${w + 8} 48" width="66" height="48"><rect y="${(40 - h) / 2}" width="${w}" height="${h}" fill="#fff" stroke="#999" stroke-width=".7"/>${ln(E[0], `M0 ${(40 + h) / 2}h${w}`)}${ln(E[1], `M0 ${(40 - h) / 2}h${w}`)}${ln(E[2], `M0 ${(40 - h) / 2}v${h}`)}${ln(E[3], `M${w} ${(40 - h) / 2}v${h}`)}</svg><div class="lf"><span>${esc(on)}</span><span>${ed ? 'кромка ' + esc(ed) : 'без кромки'}</span><span>${v.holes.length ? 'отверстий ' + v.holes.length : 'без сверления'}</span><span>${no} из ${of} шт.</span>${project}</div>${Q}</div></div>`;
    };
  state.pages = [];
  for (let i = 0; i < out.length; i += 24)
    state.pages.push({
      sec: 'Бирки',
      title: `Бирки ${i + 1}-${Math.min(i + 24, out.length)}`,
      note: g
        .filter((y, j) => y.at < i + 24 && (g[j + 1] ? g[j + 1].at : 1e9) > i)
        .map(y => y.t)
        .join('; '),
      html: out
        .slice(i, i + 24)
        .map(one)
        .join(''),
    });
  done.l = { pages: state.pages, html: state.pages.map(p => `<article class="pg lab">${p.html}</article>`).join('') };
}
