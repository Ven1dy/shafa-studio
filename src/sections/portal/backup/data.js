/* Копия данных: формат файла, проверка записей, разница между записями портала и файла, виды записей */
import { renameOld } from '../tabs/hardware.js';

const FORMAT = 'garderob-data';
/* Номер версии различает виды копии: страница, выпущенная до списка проектов, принимает только версию 1 */
const ONE = 1; // записи одного проекта, ключи без приставки
const FULL = 2; // все проекты и каталог цен, ключи с приставкой проекта
const LONGEST = 100000; // знаков в одной записи; самая длинная - pfile-arts, 4000 артикулов занимают до 80000

const pack = (version, when, rest) =>
  JSON.stringify({ format: FORMAT, version, saved: when.toISOString(), ...rest }, null, 1) + '\n';

/* project - { id, name, model, made, closed, note } */
export const makeFile = (data, when, project) => pack(ONE, when, { project, data });
export const makeFull = (data, when) => pack(FULL, when, { data });

/* Допустимая запись проекта: ключ без приставки, значение - да, число или непустой текст */
export const fits = (k, v) =>
  /^[a-z][\w-]{0,79}$/i.test(k) &&
  !k.includes('__') &&
  !(k in {}) && // имена свойств любого объекта, например constructor
  (v === true || (typeof v === 'number' && isFinite(v)) || (typeof v === 'string' && v && v.length <= LONGEST));

export const pick = (raw, ok) => Object.fromEntries(Object.entries(raw).filter(([k, v]) => ok(k, v)));

/* Записи с прежними ключами получают действующие: start.js заменяет ключи только у открытого проекта */
export const renamed = data => pick({ ...data, ...renameOld(data) }, (k, v) => v !== null);

/* all - чтение копии всех проектов: { pick, rename }. Возвращает { full, saved, project, data, skipped } или { error }.
   project - поле файла без проверки */
export function readFile(text, all) {
  let file = null;
  try {
    file = JSON.parse(text);
  } catch (e) {}
  if (!file || file.format !== FORMAT || !file.data || typeof file.data !== 'object' || Array.isArray(file.data))
    return { error: 'Это не копия данных портала. Нужен файл, сохраненный кнопкой "Сохранить".' };
  const full = file.version === FULL && !!all;
  if (file.version !== ONE && !full) return { error: 'Файл сохранен другой версией портала. Обновите страницу.' };
  const good = full ? all.pick(file.data) : pick(file.data, fits);
  return {
    full,
    saved: new Date(file.saved),
    project: file.project,
    data: full ? all.rename(good) : renamed(good),
    skipped: Object.keys(file.data).length - Object.keys(good).length,
  };
}

/* Изменения для записи. replace - удалить записи, которых нет в data */
export function changes(now, data, replace) {
  const change = {};
  for (const k of Object.keys(data)) if (now[k] !== data[k]) change[k] = data[k];
  if (replace) for (const k of Object.keys(now)) if (!(k in data)) change[k] = null;
  return change;
}

/* Записи, от которых зависят цены сметы проекта */
export const PRICES = /^((fix|bill)$|price-|pfile)/;

/* Обратные изменения: другие записи, сделанные позже, не затрагиваются */
export const inverse = (now, change) => Object.fromEntries(Object.keys(change).map(k => [k, now[k] ?? null]));

const KINDS = [
  [/^(cut|saw|drill|bore|step)-/, 'Отметки работ'],
  [/^buy-/, 'Куплено'],
  [/^fix$/, 'Цены проекта'],
  [/^bill$/, 'Смета закрытого проекта'],
  [/^price-/, 'Свои цены'],
  [/^pfile/, 'Цены из файла'],
  [/^(dim-|(shelves|mix)$)/, 'Размеры и состав шкафа'],
  [/^decors$/, 'Выбранные плиты'],
  [/^own-pieces$/, 'Свои обрезки'],
  [/^sv-/, 'Замеры ниши'],
  [/^fact-/, 'Приемка деталей'],
  [/^ink-/, 'Страницы с пометками'],
  [/^var-/, 'Варианты для сравнения'],
  [/^load-/, 'Вес для проверки фурнитуры'],
  [/^put-/, 'Где что лежит'],
  [/^sun-/, 'Настройки просмотра'],
  [/^pr-/, 'Проекты'],
  [/^cat-/, 'Каталог цен'],
];

/* [[вид записей, количество]] без пустых видов */
export function kinds(data) {
  const count = {};
  for (const k of Object.keys(data)) {
    const name = KINDS.find(x => x[0].test(k))?.[1] || 'Прочее';
    count[name] = (count[name] || 0) + 1;
  }
  return [...KINDS.map(x => x[1]), 'Прочее'].filter(name => count[name]).map(name => [name, count[name]]);
}
