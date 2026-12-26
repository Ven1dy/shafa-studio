/* Копия данных: чтение файла одного проекта или всех проектов с каталогом цен */
import { Store } from '../../../base/store/index.js';
import { readRate } from '../../../core/catalog/index.js';
import { readProject } from '../../../core/project/index.js';
import { byArea, idsIn, keyOf, SHARED, split, withArea } from './areas.js';
import { fits, pick, readFile, renamed } from './data.js';

const fitsShared = (k, v) =>
  k.startsWith('pr-') ? Store.isId(k.slice(3)) && !!readProject(v) : !k.startsWith('cat-') || !!readRate(v);

/* Записи проекта, которого нет в списке проектов файла, не принимаются: открыть такой проект нельзя */
function pickAll(raw) {
  const good = pick(raw, (k, v) => {
      const [id, key] = split(k);
      return keyOf(id, key) === k && fits(key, v) && (id !== SHARED || fitsShared(key, v));
    }),
    ids = [SHARED, ...idsIn(good)];
  return pick(good, k => ids.includes(split(k)[0]));
}

const renamedAll = data =>
  Object.assign({}, ...[...byArea(data)].map(([id, part]) => withArea(id, id === SHARED ? part : renamed(part))));

/* Проект, из которого сохранен файл. Файлы без этого поля сохранены до появления списка: в них первый проект */
function projectIn(value) {
  const p = readProject(JSON.stringify(value ?? null));
  return { name: '', ...p, id: Store.isId(value?.id) ? value.id : Store.first };
}

/* Возвращает { full, saved, project, data, skipped } или { error } с текстом для пользователя.
   full - копия всех проектов: ключи data с приставками, проекта в результате нет */
export function readCopy(text) {
  const { project, ...file } = readFile(text, { pick: pickAll, rename: renamedAll });
  return file.error || file.full ? file : { ...file, project: projectIn(project) };
}
