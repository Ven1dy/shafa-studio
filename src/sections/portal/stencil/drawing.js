/* Шаблоны 1:1: рисунок SVG, единица viewBox равна одному миллиметру бумаги */
import { Stencil } from '../../../core/stencil/index.js';
import { esc, f1, r1 } from '../../../base/lib/format.js';

const { ROW } = Stencil;
const line = (c, x1, y1, x2, y2) => `<path class="${c}" d="M${r1(x1)} ${r1(y1)}L${r1(x2)} ${r1(y2)}"/>`;
const text = (x, y, s, { anchor = 'middle', turn, c = '' } = {}) =>
  `<text class="${c}" transform="translate(${r1(x)} ${r1(y)})${turn ? ' rotate(-90)' : ''}" text-anchor="${anchor}">${esc(s)}</text>`;

export const size = h => `Ø${f1(h.d)} ${h.thru ? 'насквозь' : 'x ' + f1(h.t)}`;

/* Центр крестом, контур диаметра, подпись */
function hole(h) {
  const r = h.d / 2,
    k = r + 2.5;
  return (
    line('c', h.x - k, h.y, h.x + k, h.y) +
    line('c', h.x, h.y - k, h.x, h.y + k) +
    `<circle class="o" cx="${h.x}" cy="${h.y}" r="${r}"/>` +
    text(h.x + h.tag, h.y - 1.8, size(h), { anchor: h.tag > 0 ? 'start' : 'end' })
  );
}

const near = (list, at) => list.sort((a, b) => Math.abs(a - at) - Math.abs(b - at))[0];

/* Размеры по горизонтали от v0: между кромкой и ближним центром или над верхним */
function dimsX(p) {
  return p.dimX
    .flatMap((d, i) => {
      const k = p.under ? i : p.dimX.length - 1 - i,
        y = p.under ? p.h0 - 4 - ROW * k : 5 + ROW * k;
      return [-1, 1].map(side => {
        const x = r1(p.v0 + side * d),
          on = p.holes.filter(h => Math.abs(h.x - x) < 0.06).map(h => h.y);
        if (!on.length) return '';
        return (
          line('e', x, near(on, y), x, y - 1.5) +
          line('d', p.v0, y, x, y) +
          line('t', p.v0, y - 1.2, p.v0, y + 1.2) +
          line('t', x, y - 1.2, x, y + 1.2) +
          text((p.v0 + x) / 2, y - 0.8, f1(d))
        );
      });
    })
    .join('');
}

/* Размеры по вертикали от h0 */
function dimsY(p) {
  return p.dimY
    .flatMap((d, i) => {
      const k = p.dimY.length - 1 - i,
        x = p.inner ? p.v0 - 5 - ROW * i : p.edgeV && !p.turn ? p.w - 3 - ROW * k : 5 + ROW * k;
      return [-1, 1].map(side => {
        const y = r1(p.h0 + side * d),
          on = p.holes.filter(h => Math.abs(h.y - y) < 0.06).map(h => h.x);
        if (!on.length) return '';
        return (
          line('e', near(on, x), y, x, y) +
          line('d', x, p.h0, x, y) +
          line('t', x - 1.2, p.h0, x + 1.2, p.h0) +
          line('t', x - 1.2, y, x + 1.2, y) +
          text(x - 0.8, (p.h0 + y) / 2, f1(d), { turn: true })
        );
      });
    })
    .join('');
}

const edgeName = (letter, lab) => `кромка${letter ? ' ' + letter : lab ? '' : ' детали'}${lab ? ': ' + lab : ''}`;

/* Кромки детали, загиб за ними и линия разметки */
function guides(t, p) {
  const a = edgeName(t.corner ? 'А' : '', t.edge),
    b = edgeName('Б', t.edge2),
    [nameV, nameH] = p.turn ? [a, b] : [b, a],
    x0 = p.turn ? p.v0 : 0,
    midY = (p.edgeH ? p.h0 : p.h) / 2,
    midX = p.edgeV ? (p.turn ? p.v0 / 2 : (p.v0 + p.w) / 2) : p.w / 2,
    flap = p.h - p.h0,
    fold = (x, y, w, h) => `<rect class="f" x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}"/>`;
  return (
    (p.edgeV ? fold(x0, 0, p.turn ? p.w - p.v0 : p.v0, p.h) : '') +
    (p.edgeH ? fold(0, p.h0, p.w, flap) : '') +
    line(p.edgeV ? 'k' : 'a', p.v0, 0, p.v0, p.h) +
    line(p.edgeH ? 'k' : 'a', 0, p.h0, p.w, p.h0) +
    (p.edgeV ? text(p.turn ? p.v0 + 4.5 : p.v0 - 3, midY, nameV, { turn: true, c: 'n' }) : '') +
    (p.edgeH ? text(midX, p.h0 + Math.min(4.2, flap - 1), nameH, { c: 'n' }) : '') +
    (t.corner || p.turn ? '' : text(p.w / 2, p.h0 + 9, 'штрихпунктир - на отметку', { c: 'n' }))
  );
}

export function drawing(t) {
  const p = t.paper;
  return `<svg class="st10-s" width="${p.w}mm" height="${p.h}mm" viewBox="0 0 ${p.w} ${p.h}" role="img" aria-label="${esc(t.title)}">${guides(t, p)}${dimsX(p)}${dimsY(p)}${p.holes.map(hole).join('')}<rect class="x" x="0.1" y="0.1" width="${r1(p.w - 0.2)}" height="${r1(p.h - 0.2)}"/></svg>`;
}

/* Контрольный отрезок 100 мм с делениями через 10 мм */
export function ruler(vertical) {
  const at = (u, v) => (vertical ? [v, u] : [u, v]),
    seg = (c, a, b) => line(c, ...a, ...b),
    marks = Array.from({ length: 11 }, (_, i) => seg('t', at(2 + i * 10, i % 10 ? 4.5 : 2), at(2 + i * 10, 6))).join(
      '',
    ),
    [w, h] = at(104, 7);
  return `<svg class="st10-s st10-r${vertical ? 'v' : 'h'}" width="${w}mm" height="${h}mm" viewBox="0 0 ${w} ${h}" role="img" aria-label="Контрольный отрезок 100 мм">${seg('m', at(2, 6), at(102, 6))}${marks}${text(...at(47, 3.2), '100 мм', { turn: vertical })}</svg>`;
}
