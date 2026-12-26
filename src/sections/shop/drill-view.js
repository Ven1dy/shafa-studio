/* Сверление по шагам: экран текущего отверстия и текст для чтения вслух */
import { WC } from '../../core/calc/index.js';
import { T } from '../../core/calc/constants.js';
import { $ } from '../../base/lib/dom.js';
import { esc, f1, pl } from '../../base/lib/format.js';
import { drillDrawing } from './drill-drawing.js';
import { edges } from './drill-plan.js';

const EDGE = { u0: 'левый', u1: 'правый', v0: 'нижний', v1: 'верхний' };
const PLAIN = /^в (пласть|торец)$/; // пояснение, которое повторяет сторону
const title = q => `№${q.key} ${q.name}${q.tag ? ', ' + q.tag : ''}`;
const deep = s => (s.t ? `глубина ${f1(s.t)} мм` : 'насквозь');

/* Место начала отсчета: край показанной стороны и его подпись */
function origin(v, s) {
  const [left, low] = edges(v, s.side === 2);
  return [`от левого края${left ? ` (${left})` : ''}`, `от нижнего края${low ? ` (${low})` : ''}`];
}

const box = (name, value, note) =>
  `<p class="${name === 'X' ? 'drx' : 'dry'}"><b>${name}</b><strong>${value}</strong><span>${esc(note)}</span></p>`;

function holeText(v, s) {
  const [ox, oy] = origin(v, s),
    kind = WC.KIND[s.h.kind],
    place = s.h.f ? '' : `${WC.where(v, s.h)}, по центру толщины: ${T / 2} мм от пласти`;
  return `<div class="drc">${box('X', f1(s.x), ox)}${box('Y', f1(s.y), oy)}</div>
    <p class="drd">Ø${f1(s.d)}, ${deep(s)}</p>${place ? `<p>${esc(place[0].toUpperCase() + place.slice(1))}</p>` : ''}
    <p class="drk">${kind.n}${PLAIN.test(kind.s) ? '' : ': ' + kind.s}</p>`;
}

function cutText(v, { cut: c }) {
  const [ox, oy] = origin(v, { side: 1 }),
    span = (a, b) => `${f1(a)}<i> ... </i>${f1(b)}`;
  return `<div class="drc wide">${box('X', span(c.u, c.u + c.w), ox)}${box('Y', span(c.v, c.v + c.h), oy)}</div>
    <p class="drd">Вырез ${f1(c.w)} x ${f1(c.h)} мм</p><p>Насквозь, от ${c.v < 1 ? 'нижнего' : 'верхнего'} края детали</p>`;
}

/* Счет ведется отдельно для отверстий и вырезов */
function count({ v, plan, n }) {
  const at = n % plan.length,
    s = plan[at],
    same = plan.filter(q => !q.cut === !s.cut);
  return `${s.cut ? 'Вырез' : 'Отверстие'} ${same.indexOf(s) + 1} из ${same.length}${v.qty > 1 ? `, экземпляр ${Math.floor(n / plan.length) + 1} из ${v.qty}` : ''}`;
}

function doneText({ v, next }) {
  const list = [
    v.holes.length && pl(v.holes.length, 'отверстие', 'отверстия', 'отверстий'),
    v.cut.length && pl(v.cut.length, 'вырез', 'выреза', 'вырезов'),
  ].filter(Boolean);
  return `<p class="drw">Деталь готова</p><p>${list.join(' и ')} в каждой, ${v.qty} шт. Отметка "Просверлено" поставлена.</p>
    <p>${next ? `Следующая: ${esc(title(next))}, ${next.qty} шт.` : 'Непросверленных деталей не осталось.'}</p>`;
}

export function drawDrill(view) {
  const { v, plan, all, n, tip, next } = view,
    done = n >= all,
    s = done ? null : plan[n % plan.length];
  $('drT').textContent = title(v);
  $('drP').max = all;
  $('drP').value = n;
  $('drSvg').innerHTML = drillDrawing(v, plan, done ? plan.length : n % plan.length, !!tip.length);
  $('drI').innerHTML = done
    ? doneText(view)
    : `<p class="drn">${count(view)}</p>` +
      (tip.length
        ? `<ol class="drtip">${tip.map(t => `<li>${esc(t)}</li>`).join('')}</ol>`
        : s.cut
          ? cutText(v, s)
          : holeText(v, s));
  $('drI').scrollTop = 0;
  $('drBack').disabled = !n && tip.length > 0;
  $('drGo').textContent = done
    ? next
      ? 'Следующая деталь'
      : 'Закрыть'
    : tip.length
      ? 'Готово, дальше'
      : s.cut
        ? 'Вырезано'
        : 'Просверлено';
  $('drAll').hidden = done;
  $('drAll').textContent = v.qty > 1 ? 'Весь экземпляр готов' : 'Вся деталь готова';
}

/* Текст для чтения вслух */
export function words({ v, plan, all, n, tip, next }) {
  if (n >= all) return `Деталь готова. ${next ? `Следующая: номер ${next.key}, ${next.name}` : ''}`;
  if (tip.length)
    return tip
      .join('. ')
      .replace(/Ø/g, '')
      .replace(/ мм/g, ' миллиметров')
      .replace(/\bшт\./g, 'штуки');
  const s = plan[n % plan.length];
  if (s.cut) {
    const c = s.cut;
    return `Вырез ${f1(c.w)} на ${f1(c.h)} миллиметров. Икс от ${f1(c.u)} до ${f1(c.u + c.w)}, игрек от ${f1(c.v)} до ${f1(c.v + c.h)}.`;
  }
  const edge = s.h.f ? '' : `Торец ${EDGE[s.side]}. `;
  return `${edge}Сверло ${f1(s.d)}, ${s.t ? `глубина ${f1(s.t)}` : 'насквозь'}. Икс ${f1(s.x)}, игрек ${f1(s.y)}.`;
}
