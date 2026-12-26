/* Копия данных: возврат записей, которые были до загрузки */
import { Store } from '../../../base/store/index.js';
import { readProject } from '../../../core/project/index.js';
import { openProject, projectOf } from '../projects/list.js';
import { byArea, idsIn, recordOf, removedBy, SHARED, snapshot, split, write } from './areas.js';
import { changes, PRICES } from './data.js';

/* { change, after, name, reopen }: change - обратные изменения, after - записи сразу после загрузки, name - куда
   загружали, reopen - код проекта, который был открыт и удален загрузкой */
let undo = null;

export const undoName = () => undo?.name || '';

/* Обратные изменения берутся сравнением до и после: в них входят и цены, которые портал зафиксировал при загрузке */
export function track(name, run) {
  const before = snapshot(),
    open = Store.project;
  run(before);
  const after = snapshot();
  undo = { change: changes(after, before, true), after, name, reopen: Store.project === open ? '' : open };
}

const partOf = (flat, id) => byArea(flat).get(id) || {};
const closedIn = (flat, id) => readProject(flat[recordOf(id)])?.closed || '';

/* Что пользователь изменил в проекте после загрузки. Одни цены правкой не считаются: портал фиксирует их при открытии
   проекта. prices - проект закрыт после загрузки или закрыт с другими ценами: его цены должны остаться */
function editsOf(id, after, now) {
  const keys = Object.keys(changes(partOf(after, id), partOf(now, id), true)),
    record = after[recordOf(id)] !== now[recordOf(id)],
    closed = closedIn(now, id),
    prices = !!closed && (closed !== closedIn(after, id) || keys.some(k => PRICES.test(k)));
  return { record, prices, any: record || prices || keys.some(k => k !== 'fix') };
}

/* Код проекта и вид записи: 'record' - запись списка проектов, 'prices' или 'other' */
function kindOf(k) {
  const [id, key] = split(k);
  if (id === SHARED) return key.startsWith('pr-') ? [key.slice(3), 'record'] : [SHARED, 'other'];
  return [id, PRICES.test(key) ? 'prices' : 'other'];
}

/* Причины, по которым часть записей проекта остается. was - виды записей, которые изменила загрузка */
function reason(name, edits, removing, was) {
  if (removing && edits.any)
    return `Проект "${name}" не удален: после загрузки он ${edits.prices ? 'закрыт' : 'изменен'}.`;
  if (edits.prices && was.has('prices')) return `Цены проекта "${name}" не возвращены: после загрузки он закрыт.`;
  if (edits.record && was.has('record'))
    return `Название и состояние проекта "${name}" не возвращены: после загрузки они изменены.`;
  return '';
}

/* Возвращает прежние данные, кроме записей, которые должны остаться: проектов, удаленных или измененных после загрузки,
   и цен проектов, закрытых после нее. Результат - причины для пользователя, пустой список при полном возврате */
export function cancel() {
  const { change, after, reopen } = undo,
    now = snapshot(),
    removed = removedBy(change),
    kinds = new Map(); // код проекта -> виды записей
  for (const k of Object.keys(change)) {
    const [id, kind] = kindOf(k);
    kinds.set(id, (kinds.get(id) || new Set()).add(kind));
  }
  kinds.delete(SHARED);
  const keep = new Map(), // код проекта -> какие виды записей не возвращаются
    notes = [];
  for (const [id, was] of kinds) {
    const edits = editsOf(id, after, now),
      gone = idsIn(after).includes(id) && !idsIn(now).includes(id),
      whole = gone || (removed.includes(id) && edits.any);
    keep.set(id, { record: whole || edits.record, prices: whole || edits.prices, other: whole });
    if (!gone) notes.push(reason(projectOf(id)?.name || id, edits, removed.includes(id), was));
  }
  write(
    Object.fromEntries(
      Object.entries(change).filter(([k]) => {
        const [id, kind] = kindOf(k);
        return !keep.get(id)?.[kind];
      }),
    ),
  );
  if (reopen && Store.project === Store.first && projectOf(reopen)) openProject(reopen);
  undo = null;
  return notes.filter(Boolean);
}
