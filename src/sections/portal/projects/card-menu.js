/* Действия с карточками проектов: открыть, раскрыть меню, закрыть проект, открыть снова */
import { $ } from '../../../base/lib/dom.js';
import { Store } from '../../../base/store/index.js';
import { closeWithBill } from '../catalog/close.js';
import { reopenProject } from '../catalog/rates.js';
import { go } from '../links/route.js';
import { editProject, refusal } from './form.js';
import { askClose, askRemove, askReopen } from './form-remove.js';
import { openProject, projectOf } from './list.js';

let opened = ''; // код проекта, меню которого раскрыто
export const menuOf = () => opened;

/* Сообщение закреплено под шапкой: карточка может стоять далеко от начала страницы. Пустая строка убирает его */
export function say(t) {
  $('pjM').querySelector('p').textContent = t;
  $('pjM').hidden = !t;
}

/* Меняются только атрибуты: перерисовка списка между нажатием и отпусканием кнопки отменила бы щелчок */
function toggle(id) {
  opened = id;
  $('pjL')
    .querySelectorAll('[data-act=menu]')
    .forEach(b => {
      b.setAttribute('aria-expanded', b.dataset.id === id);
      b.nextElementSibling.hidden = b.dataset.id !== id;
    });
}

/* Закрытие сохраняет смету открытого проекта, поэтому проект сначала открывается */
function setClosed(id, closed) {
  const next = id === Store.project ? '' : ' Теперь выбран этот проект.';
  openProject(id);
  if (closed) closeWithBill();
  else reopenProject();
  const { name } = projectOf(id);
  say(
    closed
      ? `Проект "${name}" закрыт: его смета сохранена и больше не меняется.${next}`
      : `Проект "${name}" снова открыт.${next}`,
  );
}

const ACTS = {
  open(id) {
    openProject(id);
    go('model');
  },
  rename: id => editProject(id, 'name'),
  note: id => editProject(id, 'note'),
  close: id => askClose(id, () => setClosed(id, true)),
  reopen: id => askReopen(id, () => setClosed(id, false)),
  remove: id => askRemove(id, name => say(`Проект "${name}" удален.`)),
};

function click(e) {
  const b = e.target.closest('[data-act]');
  if (!b) return;
  const { act, id } = b.dataset;
  if (act === 'menu') return toggle(opened === id ? '' : id);
  // фокус переносится на кнопку меню: пункт сейчас скроется, а диалог после закрытия возвращает фокус
  const back = b.closest('.pj-l')?.previousElementSibling;
  toggle('');
  back?.focus();
  const why = act === 'open' ? '' : refusal();
  say(why);
  if (!why) ACTS[act](id);
}

export function initCardMenu() {
  $('pjM').querySelector('button').onclick = () => {
    say('');
    $('pjA').focus();
  };
  $('pjL').addEventListener('click', click);
  $('pjL').addEventListener('keydown', e => {
    if (e.key !== 'Escape' || !opened) return;
    $('pjL').querySelector(`[data-act=menu][data-id="${opened}"]`).focus();
    toggle('');
  });
  $('pjL').addEventListener('focusout', e => {
    if (opened && e.relatedTarget && !e.relatedTarget.closest('.pj-m')) toggle('');
  });
  document.addEventListener('click', e => {
    if (opened && !e.target.closest('.pj-m')) toggle('');
  });
}
