/* Страница "Проекты": список, создание, открытие; название проекта в шапке */
import { $ } from '../../../base/lib/dom.js';
import { Store } from '../../../base/store/index.js';
import { notice } from '../links/guest.js';
import { go } from '../links/route.js';
import { card } from './card.js';
import { initCardMenu, menuOf, say } from './card-menu.js';
import { initForm, newProject } from './form.js';
import { initRemove } from './form-remove.js';
import { projectOf, projects } from './list.js';

const PORTAL = 'Shafa Studio'; // в шапке страниц вне проекта: их заголовок стоит ниже
const PAGE = { '': 'Проекты', projects: 'Проекты', prices: 'Каталог цен' };
let loaded = false; // записи прочитаны хотя бы раз: при сбое связи список остается на экране
let drawn = ''; // разметка на экране
let known = ''; // список проектов, по которому она построена
let warned = ''; // показанное сообщение об отказе базы

function head() {
  const page = PAGE[location.hash.slice(1)],
    p = projectOf(Store.project),
    name = page ? PORTAL : p ? p.name : loaded ? 'Проект удален' : 'Загрузка...';
  $('prjN').textContent = $('prjN').title = name;
  $('prjS').hidden = !!page || !p?.closed;
  $('prjA').hidden = page === PAGE.projects;
  document.title = page || `${name}: портал проекта`;
}

/* Отказ базы виден в любом разделе: созданный проект исчезнет после закрытия страницы */
function warn() {
  const text = Store.mode === 'fail' ? Store.text : '';
  if (text === warned) return;
  const mine = $('guest').firstChild.textContent === warned;
  warned = text;
  if (text || mine) notice(text);
}

const chosen = p => p.id === Store.project;
/* Выбранный проект стоит первым в своей группе */
const group = (title, list) =>
  list.length
    ? `<h3>${title}</h3><ul class="pjs">${[...list.filter(chosen), ...list.filter(p => !chosen(p))].map(p => card(p, menuOf() === p.id)).join('')}</ul>`
    : '';

function listHtml() {
  if (!loaded)
    return `<p class="mut">${Store.mode === 'wait' ? 'Загружаю список проектов...' : 'Список проектов пока не загружен: база не отвечает. Проверьте интернет. Если список не появится, обновите страницу.'}</p>`;
  const all = projects();
  return (
    group(
      'Открытые',
      all.filter(p => !p.closed),
    ) +
    group(
      'Закрытые',
      all.filter(p => p.closed),
    )
  );
}

/* Замена разметки убирает фокус с кнопки: он возвращается на такую же кнопку того же проекта */
function draw() {
  const html = listHtml(),
    now = JSON.stringify(projects());
  // сообщение относится к прежнему списку. Действия карточек выводят свое после изменения
  if (now !== known) say('');
  known = now;
  $('pjA').disabled = !loaded;
  if (html === drawn) return;
  const { act, id } = $('pjL').contains(document.activeElement) ? document.activeElement.dataset : {};
  $('pjL').innerHTML = drawn = html;
  if (act) $('pjL').querySelector(`[data-act="${act}"][data-id="${id}"]`)?.focus();
}

/* После возврата из проекта: карточка выбранного проекта получает фокус и видна на экране */
function toChosen() {
  const b = $('pjL').querySelector('[aria-current]');
  b?.focus({ preventScroll: true });
  b?.closest('.pj').scrollIntoView({ block: 'nearest' });
}

export function showProjects() {
  loaded ||= Store.ready;
  head();
  draw();
}

export function initProjects() {
  $('prj').innerHTML =
    '<div class="head"><h2>Проекты</h2><div class="row"><button id="pjA" class="go">Новый проект</button><button id="pjC">Каталог цен</button></div></div><p class="mut">Выберите проект: откроются его модель, раскрой, закупка и чертежи. Цены берутся из общего каталога и фиксируются в проекте, поэтому изменения каталога не меняют готовую смету.</p><div id="pjM" hidden><p role="status"></p><button aria-label="Убрать сообщение" title="Убрать сообщение"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg></button></div><div id="pjL"></div>';
  $('pjA').onclick = () => {
    say('');
    newProject();
  };
  $('pjC').onclick = () => go('prices');
  initCardMenu();
  initForm();
  initRemove();
  const update = () => {
    loaded ||= Store.ready;
    head();
    if (!$('p-projects').hidden) draw();
  };
  Store.on(update);
  Store.on(warn);
  addEventListener('hashchange', e => {
    say('');
    update();
    const page = PAGE[location.hash.slice(1)];
    if (page) scrollTo(0, 0); // на телефоне прокручивается вся страница, а не раздел
    if (page === PAGE.projects && !PAGE[e.oldURL.split('#')[1] || '']) toChosen();
  });
  // записи браузера читаются позже в этом же запуске, без события для подписчиков
  Promise.resolve().then(update);
}
