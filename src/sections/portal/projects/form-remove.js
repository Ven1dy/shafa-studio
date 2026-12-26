/* Диалог удаления проекта: название и число записей, которые исчезнут */
import { $ } from '../../../base/lib/dom.js';
import { pl } from '../../../base/lib/format.js';
import { Store } from '../../../base/store/index.js';
import { projectOf, removeProject } from './list.js';

let target = null; // { id, name, done } проекта, который предложено удалить

/* done(название) вызывается после удаления */
export function askRemove(id, done) {
  const { name } = projectOf(id),
    n = Object.keys(Store.of(id).all()).length;
  target = { id, name, done };
  $('pdT').textContent = `Удалить проект "${name}"?`;
  $('pdI').textContent =
    `${pl(n, 'запись проекта исчезнет', 'записи проекта исчезнут', 'записей проекта исчезнут')}: размеры, отметки, цены и остальные данные. Вернуть их будет нельзя. Общий каталог цен и другие проекты не изменятся.`;
  $('pd').showModal();
}

export function initRemove() {
  $('pdX').onclick = () => $('pd').close();
  $('pdOk').onclick = () => {
    const { id, name, done } = target;
    $('pd').close();
    removeProject(id);
    done(name);
    $('pjA').focus(); // карточки, на которой был фокус, больше нет
  };
}
