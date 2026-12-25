/* Округление, запись чисел с запятой, экранирование HTML, склонение */
export const r1 = v => Math.round(v * 10) / 10;

/* 12.34 -> "12,3" */
export const f1 = v => String(Math.round(v * 10) / 10).replace('.', ',');

/* "1 234,5" -> 1234.5, пустая строка -> null, не число -> NaN */
export const parseNum = text => {
  const t = text.replace(/\s/g, '').replace(',', '.');
  return !t ? null : /^-?\d+(\.\d+)?$/.test(t) ? +t : NaN;
};

/* Всегда d знаков после запятой */
export const nf = (v, d) => v.toFixed(d === undefined ? 1 : d).replace('.', ',');

export const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');

/* pl(3, 'лист', 'листа', 'листов') -> "3 листа" */
export const pl = (n, a, b, c) => {
  const m = n % 100,
    k = n % 10;
  return n + ' ' + (m > 10 && m < 20 ? c : k === 1 ? a : k > 1 && k < 5 ? b : c);
};

/* Округление вверх. Погрешность сложения дробей не добавляет лишнюю единицу: 647.0000001 дает 647 */
export const ceil = v => Math.ceil(+v.toFixed(6));
