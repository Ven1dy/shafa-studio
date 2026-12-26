/* Записи в браузере: прежние записи первого проекта и записи, появившиеся вместе со списком проектов, лежат отдельно */
import { isNew } from './scope.js';

/* Страница, открытая до обновления сайта, пишет garderob-v1 целиком из своей памяти. Новых записей в ней нет,
   поэтому они хранятся под другим ключом */
const OLD = 'garderob-v1';
const NEW = 'garderob-projects';
const unsaved = {}; // изменения, которые не удалось записать: они добавляются к следующей записи

/* Вносит изменения в записи, null удаляет запись */
export function apply(to, change) {
  for (const k of Object.keys(change)) {
    if (change[k] === null) delete to[k];
    else to[k] = change[k];
  }
  return to;
}

const pick = (map, test) => Object.fromEntries(Object.entries(map).filter(([k]) => test(k)));
const empty = map => !Object.keys(map).length;

/* Записи из строки, null - строка повреждена */
function parsed(text) {
  try {
    const v = JSON.parse(text);
    return v && typeof v === 'object' && !Array.isArray(v) ? v : {};
  } catch (e) {
    return null;
  }
}

/* Все записи. Вместо поврежденной строки берутся записи из past. Исключение - хранение запрещено */
export function load(past = {}) {
  const old = parsed(localStorage.getItem(OLD)) || pick(past, k => !isNew(k)),
    fresh = parsed(localStorage.getItem(NEW)) || pick(past, isNew);
  return apply({ ...old, ...fresh }, unsaved);
}

/* Поврежденная строка перед заменой копируется под ключ с окончанием -broken, если хватает места */
function keep(key, text) {
  try {
    localStorage.setItem(key + '-broken', text);
  } catch (e) {}
}

/* Записывает только измененные ключи: в соседней вкладке может быть открыт другой проект */
function write(key, change) {
  if (empty(change)) return true;
  try {
    const text = localStorage.getItem(key),
      all = parsed(text);
    if (!all) keep(key, text);
    localStorage.setItem(key, JSON.stringify(apply(all || {}, change)));
    return true;
  } catch (e) {
    return false;
  }
}

/* Новые записи, которые лежат и в прежнем ключе. Там им не место: после удаления они появились бы снова */
function copies(keys) {
  try {
    const old = parsed(localStorage.getItem(OLD)) || {};
    return Object.fromEntries(keys.filter(k => k in old).map(k => [k, null]));
  } catch (e) {
    return {};
  }
}

/* Возвращает false, если записано не все. Копия убирается из прежнего ключа только после записи в новый:
   при сбое между двумя записями значение остается хотя бы в одном из них */
export function save(change) {
  Object.assign(unsaved, change);
  const fresh = pick(unsaved, isNew),
    old = pick(unsaved, k => !isNew(k)),
    freshOk = write(NEW, fresh),
    extra = freshOk ? copies(Object.keys(fresh)) : {},
    oldOk = write(OLD, { ...old, ...extra });
  if (oldOk) for (const k of Object.keys(old)) delete unsaved[k];
  // удаление не закончено, пока копия осталась в прежнем ключе; измененному значению она не мешает
  if (freshOk) for (const k of Object.keys(fresh)) if (oldOk || !(k in extra) || fresh[k] !== null) delete unsaved[k];
  return freshOk && oldOk;
}

/* f вызывается, когда записи изменила другая вкладка. key пуст, если хранилище очищено полностью */
export const watch = f => addEventListener('storage', e => [OLD, NEW, null].includes(e.key) && f());
