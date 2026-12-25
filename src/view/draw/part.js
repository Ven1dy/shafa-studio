/* Карта отверстий детали */
import { WC } from '../../core/calc/index.js';
import { col, pale } from './colors.js';
import { axes } from './part-axes.js';
import { f1, esc } from '../../base/lib/format.js';

/* Рамка чертежа: F - единица толщины линий и высоты шрифта, pad - поле вокруг детали, min - наименьший радиус отверстия, мм */
function frameOf(v, face, o) {
  const L = v.L,
    W = v.W,
    F = Math.max(L / 48, W / 24, 9) * (o.k || 1),
    pad = F * 5.4,
    X = u => pad + (face === 2 ? L - u : u),
    Y = w => pad + W - w,
    min = F * 0.3;
  return { L, W, F, pad, X, Y, min, face };
}

/* Линия кромки вдоль стороны: кромка от 2 мм - толстая темная, тоньше - тонкая серая. Сторона без кромки линии не получает */
const edgeLine = (F, e, x1, y1, x2, y2) =>
  e
    ? `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${WC.EDGE[e].t >= 2 ? 'var(--ink)' : 'var(--mut)'}" stroke-width="${WC.EDGE[e].t >= 2 ? F * 0.42 : F * 0.2}"/>`
    : '';

/* Плита, вырезы с размерами и кромка четырех сторон */
function plate(v, { L, W, F, pad, X, Y, face }) {
  const E = v.E;
  let h = `<rect x="${pad}" y="${pad}" width="${L}" height="${W}" fill="${pale(v.mat)}" stroke="var(--ink)" stroke-width="${F * 0.08}"/>`;
  for (const c of v.cut)
    h += `<rect x="${face === 2 ? pad + L - c.u - c.w : pad + c.u}" y="${pad + W - c.v - c.h}" width="${c.w}" height="${c.h}" fill="var(--bg)" stroke="var(--red)" stroke-width="${F * 0.14}"/><text x="${face === 2 ? pad + L - c.u - c.w / 2 : pad + c.u + c.w / 2}" y="${pad + W - c.v - c.h / 2}" font-size="${F * 0.72}" fill="var(--red)" text-anchor="middle" dominant-baseline="central">${f1(c.w)} x ${f1(c.h)}</text>`;
  h +=
    edgeLine(F, E[0], X(0), Y(0), X(L), Y(0)) +
    edgeLine(F, E[1], X(0), Y(W), X(L), Y(W)) +
    edgeLine(F, E[2], X(0), Y(0), X(0), Y(W)) +
    edgeLine(F, E[3], X(L), Y(0), X(L), Y(W));
  return h;
}

/* Отверстия hs: в пласти - круг, в торце - отрезок на глубину сверления. data-h - номер отверстия в v.holes */
function holeMarks(v, hs, o, { F, X, Y, min }) {
  let h = '';
  hs.forEach(q => {
    const i = v.holes.indexOf(q),
      c = col(q.kind);
    let g;
    if (q.f)
      g = `<circle cx="${X(q.u)}" cy="${Y(q.v)}" r="${Math.max(q.d / 2, min)}" fill="${q.thru ? '#fff' : c}" stroke="${c}" stroke-width="${F * 0.16}"/>`;
    else {
      const s = { u0: [1, 0], u1: [-1, 0], v0: [0, 1], v1: [0, -1] }[q.side],
        w = Math.max(q.d, min * 1.3);
      g = `<path d="M${X(q.u)} ${Y(q.v)}L${X(q.u + s[0] * q.t)} ${Y(q.v + s[1] * q.t)}" stroke="${c}" stroke-width="${w}" opacity=".62"/>`;
    }
    h += `<g data-h="${i}"${o.hide ? ' opacity="0"' : ''}>${g}</g>`;
  });
  return h;
}

/* Подпись: r - повернута вдоль оси y, a - привязка текста. Пустой текст не выводится */
const caption = (F, x, y, t, r, a) =>
  t
    ? `<text transform="translate(${x} ${y})${r ? ' rotate(-90)' : ''}" font-size="${F * 0.9}" fill="var(--mut)" text-anchor="${a || 'middle'}" dominant-baseline="central">${esc(t)}</text>`
    : '';

/* Габариты с размерными линиями и обозначения сторон. На обороте левая и правая стороны меняются местами */
function captions(v, o, { L, W, F, pad, face }) {
  const l = face === 2 ? [v.lab[1], v.lab[0]] : [v.lab[0], v.lab[1]];
  let h =
    caption(F, pad + L / 2, pad - F * 2.5, f1(L), 0) +
    `<path d="M${pad} ${pad - F * 1.6}H${pad + L}" stroke="var(--mut)" stroke-width="${F * 0.06}"/>` +
    caption(F, pad - F * 3.3, pad + W / 2, f1(W), 1) +
    `<path d="M${pad - F * 2.4} ${pad}V${pad + W}" stroke="var(--mut)" stroke-width="${F * 0.06}"/>`;
  if (!o.bare && W > F * 7)
    h +=
      caption(F, pad - F * 1.1, pad + W / 2, l[0], 1) +
      (L > F * 14 ? caption(F, pad + F * 0.1, pad - F * 0.85, v.lab[3], 0, 'start') : '');
  if (!o.bare) h += caption(F, pad, y0lab(pad, W, F), v.lab[2] ? 'нижний край: ' + v.lab[2] : '', 0, 'start');
  return h;
}

/* Деталь. face 1 = лицо чертежа, 2 = оборот (перевернута слева направо) */
export function part(v, face, o) {
  o = o || {};
  const frame = frameOf(v, face, o),
    { L, W, F, pad, X, Y } = frame;
  let h = plate(v, frame);
  const hs = v.holes.filter(q => (face === 1 ? q.f !== 2 : q.f === 2 || q.thru));
  h += holeMarks(v, hs, o, frame);
  if (!o.bare) h += axes(hs, frame);
  h += captions(v, o, frame);
  return { h, box: [L + pad * 2, W + pad * 2], X, Y, F, pad };
}

const y0lab = (pad, W, F) => pad + W + F * 4.7;
