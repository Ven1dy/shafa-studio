/* Чертежи для страниц: проекции, размеры, место детали в шкафу */
import { state } from '../state.js';
import { WC } from '../../../core/calc/index.js';
import { $ } from '../../../base/lib/dom.js';

/* ---------- чертежные помощники ---------- */
export const dimH = (a, b, y, t, F, k) =>
  `<path d="M${a} ${y}H${b}M${a} ${y - F * 0.35}v${F * 0.7}M${b} ${y - F * 0.35}v${F * 0.7}" stroke="#222325" stroke-width="${F * 0.07}" fill="none"/><text x="${(a + b) / 2}" y="${y - F * 0.32 * (k || 1) - (k < 0 ? -F * 0.2 : 0)}" font-size="${F}" text-anchor="middle" fill="#222325"${k < 0 ? ' dominant-baseline="hanging"' : ''}>${t}</text>`;

export const dimV = (a, b, x, t, F) =>
  `<path d="M${x} ${a}V${b}M${x - F * 0.35} ${a}h${F * 0.7}M${x - F * 0.35} ${b}h${F * 0.7}" stroke="#222325" stroke-width="${F * 0.07}" fill="none"/><text transform="translate(${x - F * 0.35} ${(a + b) / 2}) rotate(-90)" font-size="${F}" text-anchor="middle" fill="#222325">${t}</text>`;

const paint = m => (m === 'D' ? 'url(#txD)' : m === 'H' ? '#a9a9a9' : m ? `var(--${m})` : '#2b2c2e');

export function elev(list, u, v, far) {
  // проекция коробок на плоскость, дальние первыми
  return list
    .flatMap(q => WC.boxes(q).map(x => ({ q, x })))
    .sort((a, b) => far(b.x) - far(a.x))
    .map(({ q, x }) => {
      const [a, w] = u(x),
        [y, h] = v(x);
      return `<rect x="${a}" y="${y}" width="${w}" height="${h}" fill="${paint(q.mat)}" stroke="${q.layer === 'tumba' ? '#ecddc8' : '#222325'}" stroke-width="${q.layer === 'tumba' ? 7 : 3}"/>`;
    })
    .join('');
}

export const svg = (vb, h, st) => `<svg viewBox="${vb}" style="display:block;width:100%;${st || ''}">${h}</svg>`;

/* Где деталь стоит: косоугольная проекция, деталь выделена красным */
const pj = (x, y, d) => `${Math.round(x + d * 0.42)} ${Math.round(-y - d * 0.26)}`;

const faces = b => {
  const [x, y, d, w, h, t] = b,
    X = x + w,
    Y = y + h,
    E = d + t;
  return `M${pj(x, y, d)}L${pj(X, y, d)}L${pj(X, Y, d)}L${pj(x, Y, d)}ZM${pj(x, Y, d)}L${pj(X, Y, d)}L${pj(X, Y, E)}L${pj(x, Y, E)}ZM${pj(X, y, d)}L${pj(X, Y, d)}L${pj(X, Y, E)}L${pj(X, y, E)}Z`;
};

export const inRoom = q => q.layer === 'panel' || q.layer === 'tumba';

export function locDefs() {
  const o = $('locDefs');
  if (o) o.remove();
  const g = f =>
    state.D.b.parts
      .filter(f)
      .map(q => faces(q.box))
      .join('');
  document.body.insertAdjacentHTML(
    'afterbegin',
    `<svg id="locDefs" width="0" height="0" style="position:absolute" aria-hidden="true"><defs><path id="locA" d="${g(q => !inRoom(q))}" fill="none" stroke="#8b8781" stroke-width="7"/><path id="locB" d="${g(inRoom)}" fill="none" stroke="#8b8781" stroke-width="6"/></defs></svg>`,
  );
}

export const loc = v => {
  const q = state.D.b.parts[v.ids[0]],
    r = inRoom(q);
  return svg(
    r ? '-1360 -1260 1760 2110' : '-40 -3040 2240 3080',
    `<use href="#${r ? 'locB' : 'locA'}"/>${v.ids.map(i => `<path d="${faces(state.D.b.parts[i].box)}" fill="#c4142b" fill-opacity=".55" stroke="#8c0f1f" stroke-width="8"/>`).join('')}`,
    'max-height:132px',
  );
};
