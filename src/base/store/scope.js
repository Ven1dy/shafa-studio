/* Области хранилища: приставка ключа у записей каждого проекта и у общих записей */

/* Записи первого проекта хранятся без приставки: так они записаны до появления списка проектов */
export const FIRST = 'garderob';
const SHARED = 'all';
const MARK = '__';

export const prefix = id => (id === FIRST ? '' : id + MARK);
export const SHARED_PREFIX = prefix(SHARED);

/* Код проекта входит в ключи записей и в ссылки: строчные латинские буквы и цифры */
export const isId = id => typeof id === 'string' && /^[a-z][a-z0-9]{0,15}$/.test(id) && id !== SHARED;

/* Ключ внутри области не содержит разделителя: иначе запись первого проекта попала бы в другой проект */
export const isKey = k => !k.includes(MARK);

/* Записи, которых не было до списка проектов: общие, других проектов, цены и сохраненная смета первого проекта */
export const isNew = k => !isKey(k) || k === 'fix' || k === 'bill';

/* Записи одной области без приставки. map - все записи хранилища */
export function part(map, pre) {
  const out = {};
  for (const k of Object.keys(map)) if (pre ? k.startsWith(pre) : isKey(k)) out[k.slice(pre.length)] = map[k];
  return out;
}
