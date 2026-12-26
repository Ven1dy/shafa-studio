/* Шаблоны отверстий: размещение на бумаге, поля для подписей и размеров */
import { r1 } from '../../base/lib/format.js';

export const PAGE = { w: 190, h: 276.5 }; // печатное поле А4 190 x 277 мм, 0,5 мм - на округление при печати
export const ROW = 6; // шаг размерных линий
const FLAP = 12; // бумага за кромкой детали, по линии кромки она загибается
const LEAST = 4; // загиб меньше этого не удержать
const WIDE = 100; // остальная ширина листа занята списком деталей
const RULE = { w: 86, h: 262 }; // правее и ниже стоят контрольные отрезки
/* Подпись диаметра и глубины: отступ от центра (у чашки петли - внутри контура) и место вместе с текстом */
const gap = h => (h.d > 30 ? 3 : h.d / 2 + 1.2);
const text = h => gap(h) + (h.thru ? 19 : 15.5);
const pad = p => Math.max(6, p.d / 2 + 3.5); // от крайнего центра до линии отреза: крест целиком на бумаге
const HALF = 35; // половина кромки, по которой шаблон выравнивается

const uniq = list => [...new Set(list.map(x => Math.abs(x)).filter(x => x > 0.05))].sort((a, b) => a - b);

/* Точки в осях бумаги, ноль на пересечении линий привязки. tag - отступ подписи: больше нуля справа, меньше - слева */
function points(t, turn) {
  return t.holes.map(h => {
    const x = turn ? -h.n : h.a,
      y = turn ? -h.a : -h.n,
      left = turn ? h.n <= text(h) : !t.corner && x < 0;
    return { ...h, x, y, tag: left ? -gap(h) : gap(h) };
  });
}

function lay(t, turn) {
  const pts = points(t, turn),
    xs = pts.map(p => p.x),
    ys = pts.map(p => p.y),
    dimX = uniq(xs),
    dimY = uniq(ys),
    edgeV = t.corner || turn,
    edgeH = t.corner || !turn,
    cols = dimY.length * ROW,
    rows = dimX.length * ROW,
    // размеры между кромкой и ближним центром, если там есть место
    under = t.corner && Math.min(...ys.map(Math.abs)) >= rows + 3,
    inner = turn && Math.min(...xs.map(Math.abs)) >= cols + Math.max(...pts.map(text)) + 6,
    toLeft = Math.min(...pts.map(p => p.x - (p.tag < 0 ? text(p) : pad(p)))),
    toRight = Math.max(...pts.map(p => p.x + (p.tag > 0 ? text(p) : pad(p)))),
    right = turn ? 8 : Math.max(HALF, toRight + (edgeV ? cols : 0)),
    left = edgeV && !turn ? -FLAP : Math.min(-HALF, toLeft - (inner ? 0 : cols)),
    top = Math.min(edgeH ? -25 : -HALF, Math.min(...pts.map(p => p.y - pad(p))) - (under ? 0 : rows)),
    low = edgeH ? FLAP : Math.max(HALF, Math.max(...pts.map(p => p.y + pad(p)))),
    bottom = edgeH ? Math.max(LEAST, Math.min(low, PAGE.h + top)) : low;
  return {
    turn,
    w: r1(right - left),
    h: r1(bottom - top),
    v0: r1(-left),
    h0: r1(-top),
    edgeV,
    edgeH,
    under,
    inner,
    dimX,
    dimY,
    holes: pts.map(p => ({ ...p, x: r1(p.x - left), y: r1(p.y - top) })),
  };
}

const fits = p => p.w <= WIDE && p.h <= PAGE.h && (p.w <= RULE.w || p.h <= RULE.h);

/* x вправо, y вниз, мм. v0 - x вертикальной линии привязки, h0 - y горизонтальной: это кромка (edgeV, edgeH) или
   линия разметки. turn - кромка a стоит вертикально справа. null - шаблон не помещается на лист */
export const paper = t => [lay(t, false), lay(t, true)].find(fits) || null;
