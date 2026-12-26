/* Вопрос перед удалением и перед закрытием проекта */
import { $ } from '../../../base/lib/dom.js';
import { pl } from '../../../base/lib/format.js';
import { Store } from '../../../base/store/index.js';
import { CLOSING } from '../catalog/fix-view.js';
import { refusal } from './form.js';
import { projectOf, removeProject } from './list.js';

let agreed = null; // действие после согласия

function ask(title, text, button, danger, run) {
  agreed = run;
  $('pdT').textContent = title;
  $('pdI').textContent = text;
  $('pdOk').textContent = button;
  $('pdOk').className = danger ? 'red' : 'go';
  $('pd').showModal();
}

/* done(название) вызывается после удаления */
export function askRemove(id, done) {
  const { name } = projectOf(id),
    n = Object.keys(Store.of(id).all()).length,
    lost = n
      ? `${pl(n, 'запись проекта исчезнет', 'записи проекта исчезнут', 'записей проекта исчезнут')}: размеры, отметки, цены и остальные данные. Вернуть их будет нельзя.`
      : 'В проекте нет записей.';
  ask(
    `Удалить проект "${name}"?`,
    `${lost} Общий каталог цен и другие проекты не изменятся.`,
    'Удалить проект',
    true,
    () => {
      removeProject(id);
      done(name);
      $('pjA').focus({ preventScroll: true }); // карточки, на которой был фокус, больше нет
    },
  );
}

export const askClose = (id, run) =>
  ask(
    `Закрыть проект "${projectOf(id).name}"?`,
    `${CLOSING} Отметки "куплено" останутся доступны. Проект можно открыть снова.`,
    'Да, закрыть',
    false,
    run,
  );

export const askReopen = (id, run) =>
  ask(
    `Открыть проект "${projectOf(id).name}" снова?`,
    'Сохраненная смета будет удалена, вместо нее портал посчитает новую по текущим размерам и ценам проекта. Сумма может измениться.',
    'Да, открыть',
    false,
    run,
  );

export function initRemove() {
  $('pdX').onclick = () => $('pd').close();
  $('pdOk').onclick = () => {
    if (refusal()) {
      $('pdI').textContent = refusal(); // связь пропала, пока диалог был открыт
      return;
    }
    $('pd').close();
    agreed();
  };
}
