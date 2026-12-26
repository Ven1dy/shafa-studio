/* Чертеж для сверления: вся деталь и увеличенный участок у текущего отверстия */
import { Draw } from '../../view/draw/index.js';

const ZOOM = [600, 290]; // участок у отверстия, мм
const EDGE = 18; // поле участка у края детали, мм: меньше отступа размерной линии
const LONG = 900; // у детали короче этого размера участок не нужен: отверстия видны на общем виде

/* Размерные линии от края до отверстия (lines) и кольцо (ring). Белая подложка отделяет их от темной плиты */
function pointer(d, s) {
  const x = d.pad + s.x,
    y = d.Y(s.y),
    r = Math.max(s.d / 2, d.F * 0.5),
    line = (to, c) =>
      `<path d="${to}" stroke="#fff" stroke-width="${d.F * 0.36}"/><path d="${to}" stroke="${c}" stroke-width="${d.F * 0.2}"/>`;
  return {
    lines: line(`M${d.pad} ${y}H${x}`, '#c2410c') + line(`M${x} ${d.Y(0)}V${y}`, '#1d4ed8'),
    ring: `<g class="drq" fill="none"><circle cx="${x}" cy="${y}" r="${r}" stroke="#fff" stroke-width="${d.F * 0.5}"/><circle cx="${x}" cy="${y}" r="${r}" stroke="#e11d1d" stroke-width="${d.F * 0.26}"/></g>`,
  };
}

/* Состояние каждого отверстия стороны: готово, текущая группа, остальные */
function paint(h, plan, at) {
  const s = plan[at],
    state = plan.map((q, k) =>
      k < at ? 'ok' : s && !s.cut && q.h && q.side === s.side && q.d === s.d && q.t === s.t ? 'now' : 'wait',
    );
  return h.replace(/<g data-h="(\d+)">/g, (_, i) => {
    const k = plan.findIndex(q => q.h && q.i === +i);
    return `<g data-h="${i}" class="${state[k]}">`;
  });
}

function layer(v, plan, at, face, tip, k) {
  const d = Draw.part(v, face, { bare: true, k }),
    s = plan[at];
  let h = paint(d.h, plan, at);
  plan.slice(0, face === 1 ? at : 0).forEach(q => {
    if (q.cut) h += frame(d, q.cut, 'cutok');
  });
  if (s && s.cut) h += frame(d, s.cut, 'cutnow');
  else if (s && !tip) {
    // линии под отверстиями: иначе они закрывают готовые отверстия того же ряда
    const { lines, ring } = pointer(d, s);
    h = h.replace('<g data-h', () => lines + '<g data-h') + ring;
  }
  return { d, h };
}

const frame = (d, c, name) =>
  `<rect class="${name}" x="${d.X(c.u)}" y="${d.Y(c.v + c.h)}" width="${c.w}" height="${c.h}" stroke-width="${d.F * 0.3}"/>`;

/* Окно вокруг точки, у края детали остается поле */
const slide = (at, size, len, gap) => Math.max(-gap, Math.min(len + gap - size, at - size / 2));

/* at - номер шага в плане, plan.length - деталь готова; tip - показаны подсказки, отверстие еще не выбрано */
export function drillDrawing(v, plan, at, tip) {
  const s = plan[at],
    face = s && s.side === 2 ? 2 : 1,
    { d, h } = layer(v, plan, at, face, tip),
    gap = d.F * 1.1,
    // вложенный svg обрезает рисунок по участку: иначе в поля попадают общие размеры детали
    svg = (b, name, body) =>
      `<svg viewBox="${b.join(' ')}" role="img" aria-label="${name}"><svg x="${b[0]}" y="${b[1]}" width="${b[2]}" height="${b[3]}" viewBox="${b.join(' ')}">${body}</svg></svg>`,
    whole = [d.pad - gap, d.pad - gap, v.L + 2 * gap, v.W + 2 * gap];
  if (!s || v.L < LONG) return svg(whole, face === 2 ? 'Оборот детали' : 'Лицо детали', h);
  const [w, tall] = ZOOM,
    near = layer(v, plan, at, face, tip, 13 / d.F),
    x = s.cut ? s.cut.u + s.cut.w / 2 : s.x,
    y = s.cut ? s.cut.v + s.cut.h / 2 : s.y,
    left = slide(x, w, v.L, EDGE),
    top = slide(v.W - y, tall, v.W, EDGE),
    mark = `<rect class="drwin" x="${d.pad + left}" y="${d.pad + top}" width="${w}" height="${tall}" stroke-width="${d.F * 0.16}"/>`;
  return (
    svg(whole, face === 2 ? 'Оборот детали целиком' : 'Лицо детали целиком', h + mark) +
    svg([near.d.pad + left, near.d.pad + top, w, tall], 'Участок у отверстия', near.h)
  );
}
