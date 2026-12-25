/* Плоская анимация сверления */
import { WC } from '../../../core/calc/index.js';
import { Draw } from '../../../view/draw/index.js';
import { svg, cap } from './flat.js';
import { state } from '../state.js';
import { $ } from '../../../base/lib/dom.js';
import { f1 } from '../../../base/lib/format.js';

let dr = null;

export function drillFrame(g, u) {
  if (g.flip) u = 0;
  const v = g.v,
    cur = g.ord[Math.max(0, Math.min(g.c, g.ord.length - 1))][0],
    face = cur.f === 2 ? 2 : 1,
    id = 'd' + v.key + face;
  if (state.key !== id) {
    state.key = id;
    dr = Draw.part(v, face, { bare: true, hide: true });
    const [w, h] = dr.box,
      F = dr.F,
      H = Math.max(h + F * 5, w * 0.42);
    svg(
      `0 ${(h + F * 4 - H) / 2} ${w} ${H}`,
      dr.h +
        `<g id="fBit"><path id="fRod" stroke="#8d8a86"/><circle id="fRing" fill="none" stroke="var(--red)"/><path id="fX" stroke="var(--red)"/></g>`,
    );
  }
  document.querySelectorAll('#fsvg g[data-h]').forEach(e => e.setAttribute('opacity', 0));
  g.ord.slice(0, Math.max(0, g.c + (u > 0.6 ? 1 : 0))).forEach(([, i]) => {
    const e = document.querySelector(`#fsvg g[data-h="${i}"]`);
    if (e) e.setAttribute('opacity', 1);
  });
  const bit = $('fBit'),
    F = dr.F,
    h = g.ord[g.c] && g.ord[g.c][0];
  if (h) {
    const pr = g.c > 0 ? g.ord[g.c - 1][0] : h,
      k = Math.min(1, u / 0.45),
      e = k * k * (3 - 2 * k),
      px = q => [dr.X(q.u), dr.Y(q.v)],
      [x1, y1] = px(pr),
      [x2, y2] = px(h),
      x = x1 + (x2 - x1) * e,
      y = y1 + (y2 - y1) * e,
      r = Math.max(h.d / 2, F * 0.3) + F * 0.5,
      q = Math.max(0, (u - 0.45) / 0.55),
      s = h.f ? null : { u0: [1, 0], u1: [-1, 0], v0: [0, 1], v1: [0, -1] }[h.side];
    bit.setAttribute('opacity', 1);
    $('fRing').setAttribute('r', r);
    $('fRing').setAttribute('stroke-width', F * 0.16);
    $('fX').setAttribute('stroke-width', F * 0.12);
    $('fX').setAttribute('d', `M${-r * 1.5} 0H${r * 1.5}M0 ${-r * 1.5}V${r * 1.5}`);
    $('fRing').parentNode.setAttribute('transform', `translate(${x} ${y})`);
    const rod = $('fRod');
    if (s) {
      const dep = h.t * Math.sin(Math.PI * Math.min(1, q)),
        sy = -s[1];
      rod.setAttribute('d', `M${s[0] * dep} ${sy * dep}L${s[0] * (dep - F * 3.6)} ${sy * (dep - F * 3.6)}`);
      rod.setAttribute('stroke-width', Math.max(h.d, F * 0.4));
    } else rod.setAttribute('d', '');
  } else bit.setAttribute('opacity', 0);
  drillText(g);
}

export function drillText(g) {
  const v = g.v,
    h = g.ord[g.c] && g.ord[g.c][0],
    face = (h || g.ord[g.ord.length - 1][0]).f === 2 ? 2 : 1,
    K = h && WC.KIND[h.kind];
  cap(
    `№${v.n} ${v.name}${v.tag ? ', ' + v.tag : ''}${face === 2 ? ' (оборот)' : ''}`,
    h
      ? `${K.n}: Ø${f1(h.d)} x ${h.thru ? 'насквозь' : f1(h.t)}, X ${f1(face === 2 ? v.L - h.u : h.u)}, Y ${f1(h.v)}. Отверстие ${g.c + 1} из ${g.ord.length}`
      : `${f1(v.L)} x ${f1(v.W)} мм, отверстий ${v.holes.length}, таких деталей ${v.qty}`,
  );
}
