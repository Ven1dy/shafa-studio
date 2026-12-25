/* Чертежи видов: спереди с фасадами и без них, из комнаты, план */
import { WC } from '../../../core/calc/index.js';
import { inRoom, svg, elev, dimH, dimV } from './svg.js';

/* Размер шрифта на видах, мм в масштабе чертежа */
const FONT = 78;

/* Вид спереди для коробки [x, y, d, по x, по y, по d]: [начало, размер] по горизонтали, по вертикали и дальность */
const frontX = x => [x[0], x[3]],
  frontY = x => [-x[1] - x[4], x[4]],
  frontFar = x => x[2];

const front = (b, list, dims) =>
  svg(
    `-330 ${-b.p.H - 260} ${b.W + 520} ${b.p.H + 420}`,
    elev(list, frontX, frontY, frontFar) + dims,
    'max-height:520px',
  );

/* Вид спереди с фасадами. wardrobe - детали гардероба, fittings - ручки и штанги */
export function closedView(b, wardrobe, fittings) {
  const W = b.W,
    H = b.p.H;
  return front(
    b,
    [...wardrobe, ...fittings.filter(e => e.k === 'handle')],
    dimH(0, W, -H - 90, W, FONT) +
      dimV(-H, 0, -190, H, FONT) +
      dimV(-2100, 0, -60, 2100, FONT) +
      dimV(-H, -2100, -60, H - 2100, FONT) +
      dimH(0, 400, 110, 400, FONT) +
      dimH(400, W - 400, 110, W - 800, FONT) +
      dimH(W - 400, W, 110, 400, FONT),
  );
}

/* Вид спереди без фасадов с высотами полок. Высоты правого модуля подписаны, если отличаются от левого */
export function insideView(b, wardrobe, fittings) {
  const W = b.W,
    H = b.p.H,
    body = wardrobe.filter(q => !['doors', 'glux', 'falsh'].includes(q.layer) && q.code !== 'nak');
  const heights = b.p.S.map((l, i) => [...WC.LOW[b.p.drawers[i]], 1010, ...l]);
  return front(
    b,
    [...body, ...fittings.filter(e => e.k === 'bar')],
    dimH(0, W, -H - 90, W, FONT) +
      heights
        .map((l, i) =>
          i && String(l) === String(heights[0])
            ? ''
            : l
                .map(
                  y =>
                    `<text x="${i ? W + 20 : -20}" y="${-y}" font-size="${FONT * 0.8}" text-anchor="${i ? 'start' : 'end'}" fill="#222325">${y}</text>`,
                )
                .join(''),
        )
        .join('') +
      dimV(-2100, 0, -230, 2100, FONT),
  );
}

/* Стеновая панель и тумба, вид из комнаты. room - детали в комнате */
export function roomView(b, room) {
  const LP = b.LP;
  return svg(
    `-240 -1420 ${LP + 420} 1640`,
    elev(
      room,
      x => [x[2] + LP, x[5]],
      x => [-x[1] - x[4], x[4]],
      x => -x[0],
    ) +
      dimH(0, b.p.P, -1270, b.p.P, FONT) +
      dimH(b.p.P, b.p.P + 1718, -1270, 1718, FONT) +
      dimH(LP - 727, LP, -1270, 727, FONT) +
      dimV(-1200, 0, -80, 1200, FONT) +
      dimV(-500, 0, LP - 780, 500, FONT) +
      `<text x="${LP / 2}" y="130" font-size="${FONT}" text-anchor="middle" fill="#222325">справа гардероб</text>`,
  );
}

/* План: сечение на высоте 950 мм */
export function planView(b) {
  const W = b.W;
  // под сечением 950 мм видны верхний ящик или верхняя полка из тех, что вместо ящиков
  const top = [0, 1].map(s => Math.max(0, ...WC.LOW[b.p.drawers[s]]));
  const pl = b.parts.filter(q =>
    q.layer === 'drawers'
      ? q.move.id.endsWith('4')
      : (q.code === 'sn' && q.box[1] === top[q.side]) ||
        inRoom(q) ||
        (q.box[1] < 1000 && q.box[1] + q.box[4] > 900 && q.layer !== 'back'),
  );
  return svg(
    `-330 -1290 ${W + 520} 2290`,
    elev(
      pl,
      frontX,
      x => [-x[2] - x[5], x[5]],
      x => -x[1],
    ) +
      `<path d="M-1 1000V-1123H${W + 1}V0h170" fill="none" stroke="#222325" stroke-width="14"/>` +
      dimH(0, W, -1170, W, FONT) +
      dimV(-1120, 0, -110, 1120, FONT) +
      dimH(400, W - 400, 130, W - 800, FONT),
    'max-height:560px',
  );
}
