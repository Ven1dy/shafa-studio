/* Обмер ниши: чертеж с точками. Ниша и шкаф в общем масштабе, отклонения стен увеличены */
import { $ } from '../../../base/lib/dom.js';
import { f1 } from '../../../base/lib/format.js';
import { state } from '../state.js';
import { Verify } from '../../../core/verify/index.js';
import { mark, split } from './points.js';

export const ZOOM = 18; // увеличение отклонений стен
const X0 = 135; // ниша на чертеже, единицы viewBox
const W = 330;
const X1 = X0 + W;
const Y0 = 40;
const H = 540;
const Y1 = Y0 + H;
const SKETCH = [16, 9, 13, 11, 14, 9]; // условный наклон стен до ввода замеров

const known = l => l.every(v => v !== null);

/* Линия стены: точки на трех высотах. l - замеры стороны, back - 3 для точек в глубине */
function wallLine(l, ready, right, back, y) {
  const near = Math.min(...l),
    out = i => (ready ? Math.min(95, ((l[i] - near) * ZOOM * W) / state.b.p.niche) : SKETCH[i]);
  return Verify.HGT.map((h, i) => [right ? X1 + out(back + i) : X0 - out(back + i), y(h)]);
}

const path = l =>
  `M${l[0][0]} ${Y1 + 26}L${l.map(p => p.map(n => n.toFixed(1)).join(' ')).join('L')}L${l[2][0]} ${Y0 - 22}`;

function room(L, R, L2, R2, m) {
  const low = known(m.f) ? m.f.map(v => Math.min(40, (v - Math.min(...m.f)) * 4)) : [0, 0, 0, 0],
    top = Y0 - 22,
    end = Y1 + 96;
  return (
    `<path class="wall" d="${path(L)}L0 ${top}V${Y1 + 26}Z"/><path class="wall" d="${path(R)}L600 ${top}V${Y1 + 26}Z"/>` +
    `<path class="wall" d="M0 ${end}V${Y1 + low[0]}H${X0 - 30}L${X0} ${Y1 + low[0]}L${X1} ${Y1 + low[2]}H600V${end}Z"/>` +
    `<path class="far" d="${path(L2)}"/><path class="far" d="${path(R2)}"/>`
  );
}

function cabinet(r, y) {
  const top = y(state.b.p.H),
    shelf = y(2100),
    post = x => `M${x} ${Y1}V${shelf}`;
  return `<g class="body${r.fits === false ? ' no' : ''}"><rect x="${X0}" y="${top}" width="${W}" height="${Y1 - top}"/><path d="M${X0} ${shelf}H${X1}${post(X0 + W * 0.243)}${post(X1 - W * 0.243)}${state.b.p.doors ? post(X0 + W / 2) : ''}"/></g>`;
}

/* m - замеры, r - результат Verify.survey, hot - замер, поле которого активно */
export function drawNiche(m, r, hot) {
  const total = state.b.p.H + 60,
    y = v => Y1 - (v / total) * H,
    ready = known(m.a) && known(m.c),
    line = (k, back) => wallLine(m[k], ready, k === 'c', back, y),
    dot = (x, cy, key) => {
      const [k, i] = split(key),
        on = hot === key;
      return `<g data-to="${key}" class="pt${on ? ' on' : ''}${m[k][i] === null ? '' : ' got'}"><circle cx="${x.toFixed(1)}" cy="${cy.toFixed(1)}" r="${on ? 17 : 14}"/><text x="${x.toFixed(1)}" y="${(cy + 0.5).toFixed(1)}">${mark(key)}</text></g>`;
    },
    wallDots = (k, back) => {
      const right = k === 'c',
        x = right ? (back ? 548 : 510) : back ? 52 : 90,
        gaps = right ? r.gapR : r.gapL;
      return line(k, back)
        .map((p, i) => {
          const s = dot(x, p[1], k + (back + i));
          if (back) return s;
          const gap = gaps
            ? `<text class="gp" x="${right ? X1 - 8 : X0 + 8}" y="${p[1] + 5}" text-anchor="${right ? 'end' : 'start'}">${f1(gaps[i])}</text>`
            : '';
          return `<path class="ld" d="M${x} ${p[1]}H${p[0]}"/>${s}${gap}`;
        })
        .join('');
    },
    legs = [X0 + 24, X0 + 62, X1 - 24, X1 - 62];
  $('svD').innerHTML =
    `<svg viewBox="0 0 600 ${Y1 + 96}" role="img" aria-label="Ниша с точками замера${r.clear ? `, между стенами проходит ${f1(r.clear)} мм` : ''}">` +
    room(line('a', 0), line('c', 0), line('a', 3), line('c', 3), m) +
    cabinet(r, y) +
    `<path class="lz" d="M${X0 + W / 2} ${Y0 - 22}V${Y1 + 20}M${X0 - 6} ${y(1000)}H${X1 + 6}"/>` +
    wallDots('a', 0) +
    wallDots('a', 3) +
    wallDots('c', 0) +
    wallDots('c', 3) +
    legs.map((x, i) => dot(x, Y1 + 50, 'f' + i)).join('') +
    [X0 + 40, X1 - 40].map((x, i) => dot(x, Y0 - 18, 't' + i)).join('') +
    [X0 + W * 0.3, X0 + W / 2 + 22, X1 - W * 0.3].map((x, i) => dot(x, y(1420), 'd' + i)).join('') +
    (r.shim
      ? legs
          .map((x, i) => `<text class="gp" x="${x}" y="${Y1 + 84}" text-anchor="middle">${f1(r.shim[i])}</text>`)
          .join('')
      : '') +
    '</svg>';
}
