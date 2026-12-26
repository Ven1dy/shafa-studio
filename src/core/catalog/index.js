/* Каталог цен: запись цены, цены проекта на дату, разница с каталогом */

const good = p => typeof p === 'number' && isFinite(p) && p > 0 && p < 1e7;
const day = s => (typeof s === 'string' && /^\d{4}-\d\d-\d\d$/.test(s) ? s : '');
const parse = text => {
  try {
    const v = JSON.parse(text);
    return v && typeof v === 'object' && !Array.isArray(v) ? v : null;
  } catch (e) {
    return null;
  }
};

/* Ключ товара: артикул Kronas, без артикула - id строки. Один артикул в разных строках сметы - один товар */
export const goodKey = (id, art) => (art ? 'a' + art : id);

/* Прежние ключи товара, начиная с последнего. moved - замены { прежний ключ: новый }, замен подряд бывает несколько */
export const before = (key, moved, seen = [key]) =>
  Object.keys(moved)
    .filter(k => moved[k] === key && !seen.includes(k))
    .flatMap(k => [k, ...before(k, moved, [...seen, k])]);

/* Цены по новым ключам товаров: если цены по новому ключу нет, берется записанная по прежнему */
export function carried(rates, moved) {
  const out = { ...rates };
  for (const key of Object.values(moved).filter(Boolean)) {
    const old = before(key, moved).find(k => rates[k]);
    if (!rates[key] && old) out[key] = rates[old];
  }
  return out;
}

/* Цена в каталоге: { p, date, src }, src - откуда цена: "вписана вручную" или название файла */
export function readRate(text) {
  const v = parse(text);
  return v && good(v.p) ? { p: v.p, date: day(v.date), src: String(v.src || '').slice(0, 200) } : null;
}
export const packRate = r => JSON.stringify({ p: r.p, date: r.date, src: r.src });

/* Цены, зафиксированные в проекте: { date, rates: { ключ товара: цена } } */
export function readFix(text) {
  const v = parse(text),
    rates = v && parse(JSON.stringify(v.rates));
  if (!rates) return null;
  return { date: day(v.date), rates: Object.fromEntries(Object.entries(rates).filter(([, p]) => good(p))) };
}
export const packFix = f => JSON.stringify({ date: f.date, rates: f.rates });

/* Товары, цена которых в каталоге отличается от цены проекта: [{ key, was, now }], was = 0 - в проекте цены нет.
   keys - какие товары сравнивать, now(key) - цена каталога или 0 */
export const changed = (fix, keys, now) =>
  [...new Set(keys)]
    .map(key => ({ key, was: fix.rates[key] || 0, now: now(key) }))
    .filter(x => x.now > 0 && x.now !== x.was);

/* ---------- смета закрытого проекта ---------- */
/* Запись может прийти из чужого файла копии, поэтому проверяются тип и длина каждого поля */
const text = (v, max = 2000) => typeof v === 'string' && v.length <= max;
const num = v => typeof v === 'number' && isFinite(v) && v >= 0;
const id = v => text(v, 60) && /^[\w-]+$/.test(v);
const maybe = (v, ok) => v === undefined || ok(v);

const source = f =>
  !!f &&
  num(f.p) &&
  maybe(f.as, text) &&
  maybe(f.also, text) &&
  maybe(f.file, v => v === true) &&
  maybe(f.url, v => text(v) && /^https:\/\/[^\s"'<>]+$/.test(v));

const line = x =>
  !!x &&
  id(x.id) &&
  [x.g, x.n, x.w, x.u, x.origin].every(v => text(v)) &&
  num(x.q) &&
  num(x.p) &&
  maybe(x.from, source);

const job = x => !!x && id(x.id) && text(x.name) && text(x.u) && num(x.q) && num(x.p) && typeof x.own === 'boolean';

/* lines - строки сметы { id, g, n, w, q, u, p, from, origin }: p - действующая цена, from - цена без своей правки и ее
   описание, origin - источник действующей цены. jobs - работы { id, name, q, u, p, own } */
export const packBill = ({ lines, jobs }) => JSON.stringify({ lines, jobs });

/* { lines, jobs } или null, если записи нет или она повреждена. Строки получают признак saved */
export function readBill(raw) {
  let v = null;
  try {
    v = JSON.parse(raw);
  } catch (e) {}
  if (!Array.isArray(v?.lines) || !Array.isArray(v.jobs) || !v.lines.length) return null;
  if (!v.lines.every(line) || !v.jobs.every(job)) return null;
  return { lines: v.lines.map(x => ({ ...x, saved: true })), jobs: v.jobs };
}
