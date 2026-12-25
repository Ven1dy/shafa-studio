/* Чертежи: лист раскроя и карта отверстий. Все в миллиметрах, масштаб задает viewBox. */
window.Draw = (() => {
const f1 = v => String(Math.round(v * 10) / 10).replace('.', ',');
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const GR = { kt: 'conf', ke: 'conf', eb: 'mini', ee: 'mini', eh: 'mini', df: 'dow', de: 'dow', hc: 'hinge', hs: 'hinge', hp: 'hinge', rc: 'run', rr: 'run', rb: 'run', sc: 'scr', an: 'an' };
const col = k => `var(--k-${GR[k]})`, ink = m => m === 'D' ? '#fff' : '#241a15';

/* Заливка: у дуба настоящая текстура, волокно вдоль длины листа */
const fill = k => k === 'D' ? 'url(#txD)' : `var(--${k})`;
document.body.insertAdjacentHTML('afterbegin', `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><pattern id="txD" width="2600" height="2600" patternUnits="userSpaceOnUse" patternTransform="rotate(90)">${[[1, 1], [-1, 1], [1, -1], [-1, -1]].map(([x, y]) => `<image href="${TEX.D}" width="1301" height="1301" transform="translate(${x < 0 ? 2600 : 0} ${y < 0 ? 2600 : 0}) scale(${x} ${y})"/>`).join('')}</pattern></defs></svg>`);
/* Лист. o.cuts: сколько резов сделано; o.order: показать номера */
function sheet(s, k, o) {
  o = o || {}; const m = WC.MAT[k], n = o.cuts === undefined ? 1e9 : o.cuts;
  let h = `<rect class="raw" width="${m.L}" height="${m.W}" fill="${o.cuts === undefined ? 'var(--wall)' : fill(k)}"/>`;
  s.put.forEach((q, i) => { const v = q.h > q.w, a = Math.min(q.w, q.h), l = Math.max(q.w, q.h), t = `№${q.n}  ${f1(l)} x ${f1(a)}`, fs = Math.min(58, a * .6, l / (t.length * .58)), cx = q.x + q.w / 2, cy = q.y + q.h / 2;
    h += `<g data-n="${q.n}" data-i="${i}"${q.done > n ? ' opacity="0"' : ''}><rect x="${q.x}" y="${q.y}" width="${q.w}" height="${q.h}" fill="${fill(k)}" stroke="${o.hot === q.n ? '#c4142b' : '#241a15'}" stroke-width="${o.hot === q.n ? 16 : 4}"/><text x="${cx}" y="${cy}" font-size="${fs}" fill="${ink(k)}" text-anchor="middle" dominant-baseline="central"${v ? ` transform="rotate(-90 ${cx} ${cy})"` : ''}>${t}</text></g>`; });
  if (o.order) s.cuts.forEach((c, i) => { if (c.trim) return; const x2 = c.x + (c.v ? 0 : c.len), y2 = c.y + (c.v ? c.len : 0), p = 26 + (i * 37) % 60, bx = c.v ? c.x : c.x + Math.min(c.len / 2, p + 30), by = c.v ? c.y + Math.min(c.len / 2, p + 30) : c.y;
    h += `<path d="M${c.x} ${c.y}L${x2} ${y2}" stroke="var(--red)" stroke-width="5" pointer-events="none"/><circle cx="${bx}" cy="${by}" r="26" fill="var(--bg)" stroke="var(--red)" stroke-width="4" pointer-events="none"/><text x="${bx}" y="${by}" font-size="30" fill="var(--ink)" text-anchor="middle" dominant-baseline="central" pointer-events="none">${i + 1}</text>`; });
  return h;
}

/* Деталь. face 1 = лицо чертежа, 2 = оборот (перевернута слева направо) */
function part(v, face, o) {
  o = o || {}; const L = v.L, W = v.W, F = Math.max(L / 48, W / 24, 9) * (o.k || 1), pad = F * 5.4, X = u => pad + (face === 2 ? L - u : u), Y = w => pad + W - w, min = F * .3;
  const seg = (e, x1, y1, x2, y2) => e ? `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${WC.EDGE[e].t >= 2 ? 'var(--ink)' : 'var(--mut)'}" stroke-width="${WC.EDGE[e].t >= 2 ? F * .42 : F * .2}"/>` : '';
  const E = v.E, l = face === 2 ? [v.lab[1], v.lab[0]] : [v.lab[0], v.lab[1]];
  let h = `<rect x="${pad}" y="${pad}" width="${L}" height="${W}" fill="${v.mat === 'D' ? '#c2ab9a' : `var(--${v.mat})`}" stroke="var(--ink)" stroke-width="${F * .08}"/>`;
  for (const c of v.cut) h += `<rect x="${face === 2 ? pad + L - c.u - c.w : pad + c.u}" y="${pad + W - c.v - c.h}" width="${c.w}" height="${c.h}" fill="var(--bg)" stroke="var(--red)" stroke-width="${F * .14}"/><text x="${face === 2 ? pad + L - c.u - c.w / 2 : pad + c.u + c.w / 2}" y="${pad + W - c.v - c.h / 2}" font-size="${F * .72}" fill="var(--red)" text-anchor="middle" dominant-baseline="central">${f1(c.w)} x ${f1(c.h)}</text>`;
  h += seg(E[0], X(0), Y(0), X(L), Y(0)) + seg(E[1], X(0), Y(W), X(L), Y(W)) + seg(E[2], X(0), Y(0), X(0), Y(W)) + seg(E[3], X(L), Y(0), X(L), Y(W));
  const hs = v.holes.filter(q => face === 1 ? q.f !== 2 : q.f === 2 || q.thru);
  hs.forEach(q => { const i = v.holes.indexOf(q), c = col(q.kind); let g;
    if (q.f) g = `<circle cx="${X(q.u)}" cy="${Y(q.v)}" r="${Math.max(q.d / 2, min)}" fill="${q.thru ? '#fff' : c}" stroke="${c}" stroke-width="${F * .16}"/>`;
    else { const s = { u0: [1, 0], u1: [-1, 0], v0: [0, 1], v1: [0, -1] }[q.side], w = Math.max(q.d, min * 1.3); g = `<path d="M${X(q.u)} ${Y(q.v)}L${X(q.u + s[0] * q.t)} ${Y(q.v + s[1] * q.t)}" stroke="${c}" stroke-width="${w}" opacity=".62"/>`; }
    h += `<g data-h="${i}"${o.hide ? ' opacity="0"' : ''}>${g}</g>`; });
  if (!o.bare) { // координаты по осям
    const ax = (vals, len, put) => { const a = [...new Set(vals)].sort((x, y) => x - y), st = F * .92; let last = -1e9; const pos = a.map(x => last = Math.max(x, last + st)); let over = pos.length ? pos[pos.length - 1] - Math.max(len, a[a.length - 1]) : 0; if (over > 0) for (let i = pos.length - 1, lim = Math.max(len, a[a.length - 1]); i >= 0; i--) { pos[i] = Math.min(pos[i], lim); lim = pos[i] - st; } return a.map((x, i) => put(x, pos[i])).join(''); };
    const uu = hs.map(q => face === 2 ? L - q.u : q.u).filter(u => u > 0 && u < L).map(u => Math.round(u * 10) / 10), vv = hs.map(q => q.v).filter(x => x > 0 && x < W);
    const y0 = pad + W, x0 = pad + L;
    h += ax(uu, L, (x, p) => `<path d="M${pad + x} ${y0 + F * .3}V${y0 + F * .7}L${pad + p} ${y0 + F * 1.3}" fill="none" stroke="var(--mut)" stroke-width="${F * .06}"/><text transform="translate(${pad + p} ${y0 + F * 1.5}) rotate(-90)" font-size="${F * .84}" fill="var(--ink)" text-anchor="end" dominant-baseline="central">${f1(x)}</text>`);
    h += ax(vv, W, (y, p) => `<path d="M${x0 + F * .3} ${pad + W - y}H${x0 + F * .7}L${x0 + F * 1.3} ${pad + W - p}" fill="none" stroke="var(--mut)" stroke-width="${F * .06}"/><text x="${x0 + F * 1.5}" y="${pad + W - p}" font-size="${F * .84}" fill="var(--ink)" dominant-baseline="central">${f1(y)}</text>`);
  }
  const T = (x, y, t, r, a) => t ? `<text transform="translate(${x} ${y})${r ? ' rotate(-90)' : ''}" font-size="${F * .9}" fill="var(--mut)" text-anchor="${a || 'middle'}" dominant-baseline="central">${esc(t)}</text>` : '';
  h += T(pad + L / 2, pad - F * 2.5, f1(L), 0) + `<path d="M${pad} ${pad - F * 1.6}H${pad + L}" stroke="var(--mut)" stroke-width="${F * .06}"/>` + T(pad - F * 3.3, pad + W / 2, f1(W), 1) + `<path d="M${pad - F * 2.4} ${pad}V${pad + W}" stroke="var(--mut)" stroke-width="${F * .06}"/>`;
  if (!o.bare && W > F * 7) h += T(pad - F * 1.1, pad + W / 2, l[0], 1) + (L > F * 14 ? T(pad + F * .1, pad - F * .85, v.lab[3], 0, 'start') : '');
  if (!o.bare) h += T(pad, y0lab(pad, W, F), v.lab[2] ? 'нижний край: ' + v.lab[2] : '', 0, 'start');
  return { h, box: [L + pad * 2, W + pad * 2], X, Y, F, pad };
}
const y0lab = (pad, W, F) => pad + W + F * 4.7;
return { sheet, part, f1, esc, col, ink, GR };
})();
