/* Единицы измерения и числа прайса, пересчет цены в единицу сметы */
import { norm } from './text.js';

const UNITS = [
  ['м2', /^(м\s*[2²]|m\s*2|кв\.?\s*м|м\.?\s*кв|метр[а-я]* кв|квадрат)/],
  ['компл', /^(комп|к-?т|набор|набир|пара|пар(?![а-я])|set)/],
  ['лист', /^(лист|лст|плит|sheet)/],
  ['упак', /^(уп|пач|короб|pack)/],
  ['рул', /^(рул|бухт|бобин)/],
  ['шт', /^(шт|pcs)/],
  ['туб', /^(туб|балон|картридж)/],
  ['отв', /^(отв)/],
  ['кг', /^(кг|kg)/],
  ['л', /^(л(итр)?\.?(?![а-я]))/],
  ['м', /^(м|m|п\.?\s*м|пог[а-я]*\.?\s*м?)(\.|\s|\/|п|етр|$)/],
];

/* "м.п." -> "м", "к-т" -> "компл", незнакомая единица -> null */
export const unitOf = text => {
  const t = norm(text).replace(/^(за|1)\s+/g, '');
  return (UNITS.find(([, re]) => re.test(t)) || [null])[0];
};

/* Единица из заголовка или ячейки цены: "Ціна, грн/м2", "Цена за лист" */
export const unitIn = text => {
  const m = /(?:\/|(?:^|\s)за\s)\s*(?:1\s*)?(.+)$/.exec(norm(text));
  return (m && unitOf(m[1])) || (/м2|м²|кв\.?\s*м/.test(norm(text)) ? 'м2' : null);
};

const CUR = [
  ['USD', /\$|usd|дол/i],
  ['EUR', /€|eur|евро|євро/i],
  ['у.е.', /(^|[^а-яі])у\.?\s?[ео]\.?($|[^а-яі])/i],
];
/* Валюта, если это не гривна */
export const foreign = text => (CUR.find(([, re]) => re.test(text)) || [null])[0];

/* Разделитель тысяч - пробел, точка или запятая, в группе три цифры. Иначе 0 */
function number(s) {
  if (/^\d+([.,]\d+)?$/.test(s)) return +s.replace(',', '.');
  const [, whole, sep, tail = ''] = /^(\d{1,3}(?:([ .,])\d{3})(?:\2\d{3})*)([.,]\d+)?$/.exec(s) || [];
  return whole && tail[0] !== sep ? +(whole.replaceAll(sep, '') + tail.replace(',', '.')) : 0;
}

/* "1 234,56 грн/лист" -> { p: 1234.56, unit: 'лист', cur: null }. "18 мм", "от 100", "10 %" и текст -> null */
export function money(v) {
  if (typeof v === 'number') return v > 0 && isFinite(v) ? { p: v, unit: null, cur: null } : null;
  const s = String(v ?? '')
      .replace(/[\s\u00a0\u202f]+/g, ' ')
      .trim(),
    clean = s.replace(/грн\.?|₴|uah|\$|usd|€|eur[o]?|[єе]вро|дол[а-яі]*\.?|у\.\s?[ео]\./gi, '').trim(),
    m = /^(\d[\d .,]*?)\s*((?:\/|за ).+)?$/.exec(clean);
  if (!m) return null;
  const p = number(m[1]);
  return p > 0 ? { p, unit: m[2] ? unitIn(m[2]) : null, cur: foreign(s) } : null;
}

const round = v => (v >= 1 ? Math.round(v * 100) / 100 : Math.round(v * 1e4) / 1e4);
const f = v => String(round(v)).replace('.', ',');

/* Цена item в единице unit. Возвращает [цена или null, предупреждение]; sheet - запасной размер листа */
export function convert(item, unit, sheet) {
  const { p, unit: u, t } = item,
    need = unitOf(unit),
    area = s => (s[0] * s[1]) / 1e6;
  if (item.cur) return [null, `цена в валюте: ${item.cur}`];
  if (!u) return [p, 'единица в прайсе не указана'];
  if (u === need) return [p, ''];
  if (need === 'лист' && u === 'шт') return [p, ''];
  if (need === 'лист' && u === 'м2' && (t.sheet || sheet)) {
    const a = area(t.sheet || sheet);
    return [round(p * a), `в прайсе ${f(p)} за м2, пересчитано на лист ${f(a)} м2`];
  }
  if (need === 'м' && u === 'рул' && t.roll)
    return [round(p / t.roll), `в прайсе ${f(p)} за рулон ${t.roll} м, пересчитано на метр`];
  if (need === 'шт' && u === 'упак' && t.pack)
    return [round(p / t.pack), `в прайсе ${f(p)} за упаковку ${t.pack} шт., пересчитано на штуку`];
  if (['туб', 'отв'].includes(need) && u === 'шт') return [p, ''];
  if ((need === 'компл' && u === 'шт') || (need === 'шт' && u === 'компл'))
    return [p, `в прайсе цена за ${u}., в смете за ${need}.`];
  return [null, `в прайсе цена за ${u}, в смете за ${need}: пересчитать нельзя`];
}
