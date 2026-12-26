/* Раскрой: гильотинный, с записью каждого реза. Меньше листов, затем крупнее остаток последнего, затем короче резы */
import { KERF, MAT, TRIM } from './constants.js';
import { order, pack } from './nest-pack.js';
import { biggest, tail, usable } from './nest-tail.js';

const TAILS = 8; // сколько разных наборов деталей последнего листа уплотняется
const TAIL_TRIES = 480; // порядков укладки на все наборы
const DEEP = 40000; // деталей, укладываемых при дополнительном поиске

const sum = (l, f) => l.reduce((a, x) => a + f(x), 0);
const placed = s => sum(s.put, q => q.w * q.h);
const count = sheets => sum(sheets, s => s.cuts.length);

/* Материал, рабочее поле листа, детали и генератор с постоянным началом: одинаковый вход - одинаковый результат.
   own - свои обрезки для pack */
function setup(rows, key, board, own = []) {
  const m = Object.assign({}, MAT[key], board),
    items = [];
  for (const r of rows) if (r.mat === key) for (let i = 0; i < r.qty; i++) items.push({ n: r.n, L: r.cL, W: r.cW });
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  return { m, items, rnd, own, F: { x: TRIM, y: TRIM, w: m.L - 2 * TRIM, h: m.W - 2 * TRIM } };
}

/* Варианты раскладки: четыре правила порядка, три правила резов, с 13-го варианта порядок меняется случайно */
function variants({ m, items, rnd, F, own }, tries) {
  const list = [],
    back = [...own].reverse();
  for (let t = 0; t < (tries || 300); t++) {
    const sheets = pack(
      order(items, t % 4, t < 12 ? 0 : 0.35, rnd),
      m.grain,
      (t >> 2) % 3,
      F,
      Infinity,
      null,
      (t % 5) & 1 ? back : own,
    );
    list.push({ sheets, last: placed(sheets[sheets.length - 1]) });
  }
  return list;
}

/* Сколько листов нужно по площади: к каждой детали и к рабочему полю добавлен один пропил. Меньше ceil листов не бывает */
const byArea = ({ items, F }) => sum(items, i => (i.L + KERF) * (i.W + KERF)) / ((F.w + KERF) * (F.h + KERF));
export const need = (rows, key, board) => byArea(setup(rows, key, board));

/* Сколько покупных листов заменяют свои обрезки, если заняты целиком */
const ownArea = ({ own, F }) => sum(own, o => (o.area.w + KERF) * (o.area.h + KERF)) / ((F.w + KERF) * (F.h + KERF));

/* Дополнительный поиск на limit покупных листов: направление резов случайно для каждой детали. null - раскладка не нашлась */
function squeeze({ m, items, rnd, F, own }, limit) {
  for (let t = 0; t < DEEP / items.length; t++) {
    const ord = order(items, (t >> 2) % 4, 0.2 + 0.4 * (t % 3), rnd, true),
      sheets = pack(ord, m.grain, t & 1 ? 3 : (t >> 1) & 1, F, limit, rnd, own);
    if (sheets) return { sheets, last: placed(sheets[sheets.length - 1]) };
  }
  return null;
}

/* Обрезка края (у обрезка с чистой кромкой ее нет), доля площади, длина резов в метрах, пригодные остатки */
function finish(sheets, m) {
  for (const s of sheets) {
    const { L, W, clean } = s.piece || m,
      trim = clean
        ? []
        : [
            { x: 0, y: TRIM, len: L, v: 0, trim: 1 },
            { x: 0, y: W - TRIM, len: L, v: 0, trim: 1 },
            { x: TRIM, y: 0, len: W, v: 1, trim: 1 },
            { x: L - TRIM, y: 0, len: W, v: 1, trim: 1 },
          ];
    s.used = placed(s) / (L * W);
    s.cuts = [...trim, ...s.cuts];
    s.put.forEach(q => (q.done += trim.length));
    s.len = sum(s.cuts, c => c.len) / 1000;
    s.rest = s.free.filter(usable).sort((a, b) => b.w * b.h - a.w * a.h);
  }
  return sheets;
}

const least = (list, rate) =>
  list.reduce((best, x) => {
    const r = rate(x),
      i = best ? r.findIndex((v, j) => v !== best.r[j]) : 0;
    return i >= 0 && (!best || r[i] < best.r[i]) ? { x, r } : best;
  }, null).x;

/* Варианты с наименьшим числом листов. Дополнительный поиск выполняется, только если площадь допускает меньше листов */
function fewest(task, tries) {
  const all = variants(task, tries),
    own = task.own.length,
    floor = own + Math.max(0, Math.ceil(byArea(task) - ownArea(task) - 1e-9));
  let min = Math.min(...all.map(x => x.sheets.length));
  for (let x; min > floor && (x = squeeze(task, min - 1 - own)); min = x.sheets.length) all.push(x);
  return all.filter(x => x.sheets.length === min);
}

/* Только число листов, без выбора остатка: для проверки переноса деталей */
export const sheetCount = (rows, key, tries) => fewest(setup(rows, key), tries)[0].sheets.length;

/* board: другой размер листа { L, W } для сравнения материалов. own: свои обрезки, в результате они первые */
export function nest(rows, key, tries, board, own) {
  const task = setup(rows, key, board, own),
    { m, F, rnd } = task,
    list = fewest(task, tries),
    min = list[0].sheets.length,
    full = min > task.own.length, // есть покупные листы: уплотняется последний из них
    sets = new Map();
  for (const x of full ? [...list].sort((a, b) => a.last - b.last) : []) {
    const set = x.sheets[min - 1].put
      .map(q => q.n)
      .sort((a, b) => a - b)
      .join();
    if (!sets.has(set)) sets.set(set, x);
    if (sets.size === TAILS) break;
  }
  for (const { sheets } of sets.values()) {
    const last = sheets[min - 1].put.map(q => ({ n: q.n, L: q.w, W: q.h })),
      s = tail(last, m.grain, F, Math.ceil(TAIL_TRIES / sets.size / 2), rnd);
    if (s) list.push({ sheets: [...sheets.slice(0, -1), s] });
  }
  // остатки сравниваются с шагом 1 % листа: меньшая разница не стоит лишних резов
  const best = least(list, ({ sheets }) => [
    full && -Math.floor((biggest(sheets[min - 1]) / (m.L * m.W)) * 100),
    Math.round(sum(sheets, s => sum(s.cuts, c => c.len))),
    count(sheets),
  ]);
  return finish(best.sheets, m);
}

/* Раскладка по прежнему правилу. Нужна, когда по ней уже распилен лист: ключ отметки связан с координатами деталей */
export function nestFirst(rows, key, tries, board) {
  const task = setup(rows, key, board),
    best = least(variants(task, tries), ({ sheets, last }) => [sheets.length * 1e8 + last + count(sheets) * 2e4]);
  return finish(best.sheets, task.m);
}
