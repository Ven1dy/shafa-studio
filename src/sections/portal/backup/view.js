/* Окно загрузки копии данных: из какого проекта файл, куда он загружается, что изменится */
import { $ } from '../../../base/lib/dom.js';
import { esc, pl } from '../../../base/lib/format.js';
import { projectOf } from '../projects/list.js';
import { byArea, snapshot } from './areas.js';
import { changes, kinds } from './data.js';
import { intoProject, recordFrom } from './load.js';
import { plan, SAME, warnings } from './plan.js';

export const records = n => pl(n, 'запись', 'записи', 'записей');

const savedAt = d =>
  isNaN(d)
    ? 'дата сохранения не указана'
    : `сохранен ${d.toLocaleString('ru-RU', { dateStyle: 'short', timeStyle: 'short' })}`;

const table = (head, rows) => {
  $('bkL').tHead.innerHTML = `<tr>${head.map(t => `<th>${t}</th>`).join('')}</tr>`;
  $('bkL').tBodies[0].innerHTML = rows
    .map(r =>
      r.length === 1
        ? `<tr><td colspan="${head.length}">${esc(r[0])}</td></tr>`
        : `<tr>${r.map(x => `<td${typeof x === 'number' ? ' class="r"' : ''}>${esc(x)}</td>`).join('')}</tr>`,
    )
    .join('');
};

const warn = list => ($('bkW').innerHTML = list.map(t => `<b>${esc(t)}</b>`).join('<br>'));

/* Название проекта, из которого сохранен файл. Прежние файлы названия не содержат */
const origin = p => (p.name ? `проект "${p.name}"` : 'проект без названия, до появления списка проектов');

/* Файл из другого проекта. Сравниваются коды: название пользователь может изменить */
const foreign = (project, target) =>
  project.id !== target.id
    ? [`Файл из другого проекта. Его размеры, отметки и цены попадут в проект "${target.name}".`]
    : [];

function showFull({ data, saved }) {
  const now = snapshot(),
    add = changes(now, data, false),
    all = changes(now, data, true);
  $('bkT').textContent = `Файл: все проекты и каталог цен, ${savedAt(saved)}.`;
  const list = plan(now, data, add, all),
    rows = list.filter(r => r.add !== SAME || r.all !== SAME),
    same = list.length - rows.length;
  warn(warnings(add, all));
  table(
    ['Проект', 'Добавить', 'Заменить все'],
    [...rows.map(r => [r.name, r.add, r.all]), ...(same ? [[`Без изменений: ${same}`]] : [])],
  );
  $('bkN').textContent =
    '"Добавить" оставит ваши проекты и записи, а совпадающие возьмет из файла. "Заменить все" удалит проекты, цены каталога и записи, которых нет в файле.';
  return { add, all };
}

function showOne(file, target) {
  const { data, saved, project } = file;
  const now = snapshot(),
    mine = target ? byArea(now).get(target.id) || {} : {},
    add = target ? intoProject(now, target.id, file, false) : {},
    all = target ? intoProject(now, target.id, file, true) : {},
    next = target && recordFrom(file, target.id),
    count = [data, mine].map(x => Object.fromEntries(kinds(x)));
  $('bkT').textContent =
    `Файл: ${origin(project)}, ${savedAt(saved)}. ` +
    (target
      ? `Загружается в проект "${target.name}"${next ? `, он получит название "${next.name}"${next.closed && ' и будет закрыт'}` : ''}.`
      : 'Этого проекта в портале нет: он будет создан.');
  warn(target ? [...foreign(project, target), ...warnings(add, all)] : []);
  table(
    ['Записи', 'В файле', ...(target ? ['В проекте'] : [])],
    kinds({ ...mine, ...data }).map(([name]) => [name, ...count.map(c => c[name] || 0).slice(0, target ? 2 : 1)]),
  );
  $('bkN').textContent = target
    ? '"Добавить" оставит записи проекта, а совпадающие возьмет из файла. "Заменить все" удалит записи, которых нет в файле.' +
      (next ? '' : ' "Новый проект" не меняет существующие проекты.')
    : '';
  return { add, all };
}

/* target - код проекта, в который загружают. Возвращает false, если данные совпадают и загружать нечего */
export function show(file, target) {
  const to = file.full ? null : projectOf(target),
    { add, all } = file.full ? showFull(file) : showOne(file, to),
    same = !Object.keys(all).length;
  $('bkS').textContent = file.skipped ? `Не прочитано: ${records(file.skipped)} с недопустимым форматом.` : '';
  $('bkAdd').hidden = $('bkAll').hidden = !file.full && !to;
  $('bkAdd').disabled = !Object.keys(add).length;
  $('bkAll').disabled = same;
  // проект создан по ссылке с кодом из файла: второй проект с теми же данными не нужен
  $('bkNew').hidden = file.full || (!!to && !!recordFrom(file, to.id));
  $('bkNew').classList.toggle('go', !file.full && !to);
  return !same || (!file.full && (!to || foreign(file.project, to).length > 0));
}

/* Кнопки копии всех проектов для страницы "Проекты" */
export function mountBackup(box) {
  box.innerHTML =
    '<h3>Копия данных</h3><p class="mut">В файл сохраняются все проекты и каталог цен. Копия нужна, если данные браузера будут удалены или портал откроют на другом устройстве.</p><div class="row"><button id="bkAllSave">Сохранить все проекты и цены</button><button id="bkAllLoad">Загрузить из файла</button><button id="bkAllUndo" hidden></button></div><p id="bkAllM" class="mut small" role="status"></p>';
}
