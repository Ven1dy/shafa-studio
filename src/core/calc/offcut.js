/* Раскрой со своими обрезками: обрезок берется, только если покупных листов меньше или их остаток крупнее */
import { MAT, TRIM } from './constants.js';
import { nest } from './nest.js';
import { bought, ownOnes } from './sheet.js';

const FEW = 60; // раскладок на проверку, нужен ли отдельный обрезок
const CHECKS = 300; // раскладок на все такие проверки
const STEP = 0.01; // разница остатков меньше 1 % листа не учитывается, как в nest

const area = f => f.w * f.h;
const placed = s => s.put.reduce((a, q) => a + area(q), 0);

/* Рабочее поле обрезка { L, W, clean }. clean - кромка чистая, край не обрезается */
function field({ L, W, clean }) {
  const t = clean ? 0 : TRIM;
  return { x: t, y: t, w: L - 2 * t, h: W - 2 * t };
}

/* Помещается ли на обрезок хотя бы одна деталь материала key */
export function useful(rows, key, piece, grain) {
  const f = field(piece),
    fit = (l, w) => l <= f.w && w <= f.h;
  return rows.some(r => r.mat === key && r.qty && (fit(r.cL, r.cW) || (!grain && fit(r.cW, r.cL))));
}

/* Крупный остаток последнего покупного листа, мм2 */
export const lastRest = sheets => {
  const s = bought(sheets).at(-1);
  return s?.rest[0] ? area(s.rest[0]) : 0;
};

/* Чем раскрой a лучше b: на сколько меньше покупных листов, при равном числе - на какую долю листа крупнее остаток */
function gain(a, b, m) {
  const n = bought(b).length - bought(a).length;
  return n || (bought(a).length ? (lastRest(a) - lastRest(b)) / (m.L * m.W) : 0);
}

/* pieces - обрезки [{ L, W, clean }], каждый в одном экземпляре. base - раскрой без обрезков.
   Возвращает base, если обрезки ничего не дают, иначе покупные листы и за ними использованные обрезки (поле piece) */
export function nestOwn(rows, key, tries, board, pieces, base) {
  const m = { ...MAT[key], ...board },
    fit = pieces
      .filter(p => useful(rows, key, p, m.grain))
      .map(p => ({ area: field(p), piece: { L: p.L, W: p.W, clean: !!p.clean } }))
      .sort((a, b) => area(b.area) - area(a.area)),
    lay = (own, n) => nest(rows, key, n, board, own).filter(s => s.put.length);
  if (!fit.length) return base;
  let best = lay(fit, tries);
  if (gain(best, base, m) < STEP) return base;
  // обрезок, без которого результат не хуже, остается владельцу: сначала проверяются занятые меньше всего
  const all = best,
    own = ownOnes(best).sort((a, b) => placed(a) - placed(b));
  let left = fit.filter(o => own.some(s => s.piece === o.piece));
  if (left.length > 1)
    for (const { piece } of own) {
      const next = left.filter(o => o.piece !== piece),
        l = next.length && lay(next, Math.min(FEW, Math.ceil(CHECKS / own.length)));
      if (!l || gain(l, all, m) < -STEP || gain(l, base, m) < STEP) continue;
      best = l;
      left = next.filter(o => l.some(s => s.piece === o.piece));
    }
  const size = s => s.piece.L * s.piece.W;
  return [
    ...bought(best),
    ...ownOnes(best)
      .sort((a, b) => size(b) - size(a))
      .map((s, i) => ({ ...s, piece: { ...s.piece, no: i + 1 } })),
  ];
}
