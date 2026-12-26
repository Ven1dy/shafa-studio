/* Копия данных: загрузка в портал */
import { Store } from '../../../base/store/index.js';
import { nameWrong, newId, packProject } from '../../../core/project/index.js';
import { isLinked, openProject, projectOf, projects, today } from '../projects/list.js';
import { byArea, recordOf, removedBy, snapshot, withArea, write } from './areas.js';
import { changes } from './data.js';
import { track } from './undo.js';

const NAME = 60; // знаков в названии проекта, предел из core/project

/* Закрытым проект становится, только если в файле есть его цены: в закрытый проект цены из каталога не поступают */
const stateFrom = ({ project, data }) => ({
  model: project.model || 'wardrobe',
  ...(project.made && { made: project.made }),
  closed: data.fix ? project.closed || '' : '',
  note: project.note || '',
});

/* Проект создан по ссылке, и код в файле совпадает: название, дата, заметка и состояние берутся из файла.
   Возвращает новую запись списка проектов или null */
export function recordFrom({ project, data }, id) {
  const { id: _, ...mine } = projectOf(id) || {};
  if (project?.id !== id || !project.name || !isLinked(mine.name || '')) return null;
  return {
    ...mine,
    ...stateFrom({ project, data }),
    name: isLinked(project.name) ? mine.name : freeName(project.name),
  };
}

/* Изменения для записей проекта id. Цены проекта сохраняются, если в файле их нет: он записан до появления каталога */
export function intoProject(now, id, file, replace) {
  const { data } = file;
  const mine = byArea(now).get(id) || {},
    keep = !data.fix && mine.fix ? { fix: mine.fix } : {};
  const change = withArea(id, changes(mine, { ...data, ...keep }, replace)),
    record = recordFrom(file, id),
    text = record && packProject(record);
  if (text && text !== now[recordOf(id)]) change[recordOf(id)] = text;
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

/* Код нового проекта: код из файла, чтобы напечатанные QR-коды вели в этот проект. Новый код - если код из файла занят
   или файл сохранен из первого проекта: он есть на каждом устройстве */
const codeFor = id =>
  Store.isId(id) && !projectOf(id)
    ? id
    : newId(
        projects().map(p => p.id),
        Date.now(),
        Math.random(),
      );

/* Новый проект из файла. Возвращает название */
export function loadNew(file, name) {
  const free = freeName(name);
  track(free, () => {
    const id = codeFor(file.project.id),
      record = packProject({ name: free, model: '', made: today(), ...stateFrom(file) });
    write({ ...withArea(id, file.data), [recordOf(id)]: record });
  });
  return free;
}
