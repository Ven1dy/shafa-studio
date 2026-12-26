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
