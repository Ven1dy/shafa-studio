/* Диалог проекта: создание, название и заметка */
import { $ } from '../../../base/lib/dom.js';
import { esc } from '../../../base/lib/format.js';
import { Store } from '../../../base/store/index.js';
import { nameWrong } from '../../../core/project/index.js';
import { go } from '../links/route.js';
import { sizesOf } from './card.js';
import { createProject, openProject, projectOf, projects, saveProject } from './list.js';

/* Причина, по которой изменить список сейчас нельзя, или пустая строка */
export const refusal = () =>
  Store.ready ? '' : 'База не отвечает, изменение не сохранится. Проверьте интернет и повторите.';

let editing = ''; // код изменяемого проекта, пусто при создании

function show(p, field) {
  editing = p ? p.id : '';
  $('pnT').textContent = p ? 'Название и заметка' : 'Новый проект';
  $('pnN').value = p ? p.name : '';
  $('pnD').value = p ? p.note : '';
  $('pnS').hidden = !!p;
  $('pnOk').textContent = p ? 'Сохранить' : 'Создать и открыть';
  wrong('');
  $('pn').showModal();
  $(field).focus();
  if (field === 'pnN') $(field).select();
}

function wrong(t) {
  $('pnE').textContent = t;
  $('pnN').setAttribute('aria-invalid', !!t);
}

export function newProject() {
  $('pnF').innerHTML =
    `<option value="">Исходные: ${sizesOf('')}</option>` +
    projects()
      .map(p => `<option value="${p.id}">${esc(p.name)}: ${sizesOf(p.id)}</option>`)
      .join('');
  show(null, 'pnN');
}

export const editProject = (id, what) => show(projectOf(id), what === 'note' ? 'pnD' : 'pnN');

/* Причина отказа или пустая строка. Проект могли удалить в другой вкладке, пока диалог открыт */
function whyNot(name, from) {
  if (refusal()) return refusal();
  if (editing && !projectOf(editing)) return 'Этот проект уже удален.';
  if (!editing && from && !projectOf(from)) return 'Проект, из которого берутся размеры, уже удален. Выберите другой.';
  const others = projects().filter(p => p.id !== editing);
  return nameWrong(
    name,
    others.map(p => p.name),
  );
}

function submit(e) {
  e.preventDefault();
  const name = $('pnN').value.trim(),
    note = $('pnD').value.trim(),
    from = $('pnF').value,
    why = whyNot(name, from);
  wrong(why);
  if (why) return $('pnN').focus();
  $('pn').close();
  if (editing) return saveProject(editing, { name, note });
  // цены из каталога фиксируются при открытии, см. switch.js
  openProject(createProject({ name, note, from }));
  go('model');
}

export function initForm() {
  $('pn').querySelector('form').addEventListener('submit', submit);
  $('pnN').addEventListener('input', () => wrong(''));
  $('pnX').onclick = () => $('pn').close();
}
