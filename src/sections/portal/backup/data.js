/* Копия данных: формат файла, проверка при чтении, список изменений */
const FORMAT = 'garderob-data';
const VERSION = 1;
const LONGEST = 100000; // знаков в одной записи; самая длинная - pfile-arts, 4000 артикулов занимают до 80000

export const makeFile = (data, when) =>
  JSON.stringify({ format: FORMAT, version: VERSION, saved: when.toISOString(), data }, null, 1) + '\n';

const fits = (k, v) =>
  /^[a-z][\w-]{0,79}$/i.test(k) &&
  (v === true || (typeof v === 'number' && isFinite(v)) || (typeof v === 'string' && v && v.length <= LONGEST));

/* Возвращает { saved, data, skipped } или { error } с текстом для пользователя */
export function readFile(text) {
  let file = null;
  try {
    file = JSON.parse(text);
  } catch (e) {}
  if (!file || file.format !== FORMAT || !file.data || typeof file.data !== 'object')
    return { error: 'Это не копия данных гардероба. Нужен файл, сохраненный кнопкой "Сохранить данные в файл".' };
  if (file.version !== VERSION) return { error: 'Файл сохранен другой версией портала. Обновите страницу.' };
  const all = Object.entries(file.data),
    good = all.filter(([k, v]) => fits(k, v));
  return { saved: new Date(file.saved), data: Object.fromEntries(good), skipped: all.length - good.length };
}

/* Изменения для Store.put. replace - удалить записи, которых нет в файле */
export function changes(now, data, replace) {
  const change = {};
  for (const k of Object.keys(data)) if (now[k] !== data[k]) change[k] = data[k];
  if (replace) for (const k of Object.keys(now)) if (!(k in data)) change[k] = null;
  return change;
}

/* Обратные изменения: другие записи, сделанные после загрузки, не затрагиваются */
export const inverse = (now, change) => Object.fromEntries(Object.keys(change).map(k => [k, now[k] ?? null]));

const KINDS = [
  [/^(cut|saw|drill|bore|step)-/, 'Отметки работ'],
  [/^buy-/, 'Куплено'],
  [/^price-/, 'Свои цены'],
  [/^(dim-|(shelves|mix)$)/, 'Размеры и состав шкафа'],
  [/^own-pieces$/, 'Свои обрезки'],
  [/^sv-/, 'Замеры ниши'],
  [/^fact-/, 'Приемка деталей'],
  [/^ink-/, 'Страницы с пометками'],
  [/^var-/, 'Варианты для сравнения'],
  [/^load-/, 'Вес для проверки фурнитуры'],
  [/^put-/, 'Где что лежит'],
  [/^sun-/, 'Настройки просмотра'],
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
