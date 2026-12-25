/* Правила для подвижных полок: границы, шаг, запрещенные зоны */
import { HINGE, T } from './constants.js';

/* Полки модулей 1 и 3. bad: где низ полки стоять не может. Петля: 40 мм от центра до пласти полки; винт стяжки с модулем 2: 20 мм под отвертку */
export const SHELF = {
  fix: 1010,
  top: 2082,
  gap: 120,
  min: 2,
  max: 5,
  bad: [
    ...HINGE.y.filter(y => y > 1010).map(y => [y - 40 - T, y + 40, 'петля']),
    ...[1700, 1900, 2040].map(y => [y - 20 - T, y + 20, 'винт стяжки']),
  ].sort((a, b) => a[0] - b[0]),
  // ближайшее допустимое место для полки i в списке l; null, если между соседями его нет
  fit(l, i, y) {
    const lo = (i ? l[i - 1] : this.fix) + T + this.gap,
      hi = (i < l.length - 1 ? l[i + 1] : this.top) - T - this.gap,
      ok = v => v >= lo && v <= hi && !this.bad.some(b => v > b[0] && v < b[1]);
    y = Math.round(Math.max(lo, Math.min(hi, y)));
    if (hi < lo) return null;
    if (ok(y)) return y;
    const c = [lo, hi, ...this.bad.flatMap(b => [b[0], b[1]])]
      .filter(ok)
      .sort((a, b) => Math.abs(a - y) - Math.abs(b - y));
    return c.length ? c[0] : null;
  },
  // новая полка в проеме над полкой i (-1: над нижней)
  add(l, i) {
    if (l.length >= this.max) return null;
    const a = i < 0 ? this.fix : l[i],
      z = i < l.length - 1 ? l[i + 1] : this.top,
      n = l.slice();
    n.splice(i + 1, 0, 0);
    const y = this.fit(n, i + 1, (a + T + z) / 2 - T / 2);
    if (y === null) return null;
    n[i + 1] = y;
    return n;
  },
  valid(l) {
    return (
      Array.isArray(l) &&
      l.length >= this.min &&
      l.length <= this.max &&
      l.every((y, i) => Number.isInteger(y) && this.fit(l, i, y) === y)
    );
  },
};
