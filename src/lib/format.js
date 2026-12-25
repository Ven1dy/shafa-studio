/* Округление, запись чисел с запятой, экранирование HTML, склонение */
export const r1 = v => Math.round(v * 10) / 10;

/* 12.34 -> "12,3" */
export const f1 = v => String(Math.round(v * 10) / 10).replace('.', ',');

/* Всегда d знаков после запятой */
export const nf = (v, d) => v.toFixed(d === undefined ? 1 : d).replace('.', ',');

export const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');

/* pl(3, 'лист', 'листа', 'листов') -> "3 листа" */
export const pl = (n, a, b, c) => {
  const m = n % 100,
    k = n % 10;
  return n + ' ' + (m > 10 && m < 20 ? c : k === 1 ? a : k > 1 && k < 5 ? b : c);
};
