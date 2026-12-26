/* Копия данных: загрузка в портал и возврат прежних данных */
import { Store } from '../../../base/store/index.js';
import { nameWrong, packProject } from '../../../core/project/index.js';
import { createProject, isLinked, openProject, projectOf, projects, saveProject } from '../projects/list.js';
import { byArea, idsIn, recordOf, removedBy, SHARED, snapshot, split, withArea, write } from './areas.js';
import { changes } from './data.js';

const NAME = 60; // знаков в названии проекта, предел из core/project

/* { change, after, name, reopen }: change - обратные изменения, after - записи сразу после загрузки, name - куда
   загружали, reopen - код проекта, который был открыт и удален загрузкой */
let undo = null;

export const undoName = () => undo?.name || '';

/* Обратные изменения берутся сравнением до и после: в них входят и цены, которые портал зафиксировал при загрузке */
function track(name, run) {
  const before = snapshot(),
    open = Store.project;
  run(before);
  const after = snapshot();
  undo = { change: changes(after, before, true), after, name, reopen: Store.project === open ? '' : open };
}

/* Название из файла для проекта, созданного по ссылке, или пустая строка. Код в файле должен совпадать с кодом проекта */
export function nameFrom(project, id) {
  const fits = project?.id === id && project.name && !isLinked(project.name);
  return fits && isLinked(projectOf(id)?.name || '') ? freeName(project.name) : '';
}

/* Изменения для записей проекта id. Цены проекта сохраняются, если в файле их нет: он записан до появления каталога */
export function intoProject(now, id, { data, project }, replace) {
  const mine = byArea(now).get(id) || {},
    keep = !data.fix && mine.fix ? { fix: mine.fix } : {};
  const change = withArea(id, changes(mine, { ...data, ...keep }, replace)),
    name = nameFrom(project, id);
  if (name) {
    const { id: _, ...record } = projectOf(id);
    change[recordOf(id)] = packProject({ ...record, name });
  }
  return change;
}

/* build(записи портала) - изменения. Возвращает количество измененных записей */
export function load(name, build) {
  let count = 0;
  track(name, before => {
    let change = build(before);
    if (removedBy(change).includes(Store.project)) {
      openProject(Store.first);
      change = build(snapshot()); // открытие проекта могло зафиксировать в нем цены
    }
    count = Object.keys(change).length;
    write(change);
  });
  return count;
}

/* Свободное название: "Кухня", "Кухня 2", "Кухня 3" */
export function freeName(name) {
  const used = projects().map(p => p.name);
  let next = name.slice(0, NAME);
  for (let n = 2; nameWrong(next, used); n++) next = name.slice(0, NAME - 4).trim() + ' ' + n;
  return next;
}

/* Новый проект из файла. Закрытым он остается, только если в файле есть цены проекта. Возвращает название */
export function loadNew({ project, data }, name) {
  const free = freeName(name);
  track(free, () => {
    const id = createProject({ name: free, note: project.note });
    saveProject(id, {
      model: project.model || 'wardrobe',
      ...(project.made && { made: project.made }),
      closed: data.fix ? project.closed || '' : '',
    });
    Store.of(id).put(data);
  });
  return free;
}

/* Записи проекта изменены после загрузки. Цены не учитываются: портал фиксирует их при открытии проекта */
function edited(id, after, now) {
  const part = flat => byArea(flat).get(id) || {};
  return Object.keys(changes(part(after), part(now), true)).some(k => k !== 'fix');
}

/* Возвращает прежние данные. Не затрагиваются проекты, удаленные после загрузки, и добавленные загрузкой проекты, в
   которых уже есть новые записи: их названия - результат функции */
export function cancel() {
  const { change, after, reopen } = undo,
    now = snapshot(),
    has = (flat, id) => idsIn(flat).includes(id),
    kept = removedBy(change).filter(id => has(now, id) && edited(id, after, now)),
    skip = id => kept.includes(id) || (has(after, id) && !has(now, id)),
    names = kept.map(id => projectOf(id)?.name || id);
  write(
    Object.fromEntries(
      Object.entries(change).filter(([k]) => {
        const [id, key] = split(k);
        return !skip(id === SHARED && k.startsWith(recordOf('')) ? key.slice(3) : id);
      }),
    ),
  );
  if (reopen && Store.project === Store.first && projectOf(reopen)) openProject(reopen);
  undo = null;
  return names;
}
