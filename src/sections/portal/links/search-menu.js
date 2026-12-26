/* Поиск: строки разделов, инструментов и файлов */
import { $ } from '../../../base/lib/dom.js';
import { share } from './link.js';
import { openProject, projects } from '../projects/list.js';
import { go, goThen, inModel } from './route.js';
import { openSurvey } from '../survey/dialog.js';
import { Scene } from '../../../three/scene/index.js';
import { Store } from '../../../base/store/index.js';

// инструмент 3D-модели: кнопка нажимается, только если инструмент выключен
const toolItem = (k, t) => ({
  g: 'Инструмент',
  t,
  d: '3D-модель',
  f: () => inModel(() => Scene.is(k) || $('tools').querySelector(`[data-t=${k}]`).click()),
});

const sectionItems = () => [
  ...[...document.querySelectorAll('#nav a')].map(a => ({
    g: 'Раздел',
    t: a.textContent,
    f: () => go(a.hash.slice(1)),
  })),
  { g: 'Раздел', t: 'Бирки на детали', d: 'лист А4, 24 бирки', f: () => go('labels') },
  { g: 'Раздел', t: 'Открыть на телефоне', d: 'QR-код и ссылка', f: share },
  {
    g: 'Раздел',
    t: 'Состав шкафа',
    d: 'число ящиков, секции, двери',
    f: () => goThen('spec', () => $('cons').scrollIntoView()),
  },
  {
    g: 'Раздел',
    t: 'Размеры под замер',
    d: 'ширина ниши, высота, левая панель',
    f: () =>
      goThen('spec', () => {
        $('pW').scrollIntoView({ block: 'center' });
        $('pW').focus();
      }),
  },
];

const toolItems = () => [
  { g: 'Инструмент', t: 'Смотреть фильм', d: 'от листа до готового шкафа', f: () => $('toFilm').click() },
  {
    g: 'Инструмент',
    t: 'Разобрать на детали',
    d: '3D-модель',
    f: () =>
      inModel(() => {
        if ($('boom').value === '0') $('bBoom').click();
      }),
  },
  toolItem('walk', 'Прогулка по комнате'),
  toolItem('shelf', 'Переставить полки'),
  toolItem('load', 'Нагрузка на полки'),
  {
    g: 'Инструмент',
    t: 'Обмер ниши',
    d: 'замеры лазером, щели, подкладки',
    f() {
      go('spec');
      openSurvey();
    },
  },
  {
    g: 'Инструмент',
    t: 'Приемка деталей',
    d: 'размеры из цеха',
    f: () => goThen('spec', () => $('fcB').scrollIntoView({ block: 'center' })),
  },
  toolItem('led', 'Подсветка'),
  toolItem('eve', 'Вечерний свет'),
  toolItem('sun', 'Солнце: время суток'),
  toolItem('things', 'Вещи в шкафу'),
  toolItem('where', 'Где что лежит'),
  toolItem('tape', 'Рулетка'),
  toolItem('cut', 'Разрез'),
  toolItem('xray', 'Рентген, крепеж'),
];

const fileItems = () => [
  {
    g: 'Файл',
    t: 'DXF для станка с ЧПУ',
    d: 'сверление и раскрой, архив',
    f() {
      go('spec');
      $('cnc').click();
    },
  },
  { g: 'Файл', t: '3D-модель и AR', d: 'USDZ для iPhone, GLB', f: () => $('ar').showModal() },
];

/* Страницы вне проекта и список проектов: доступны в любом месте */
export const lobbyItems = () => [
  { g: 'Раздел', t: 'Список проектов', d: 'открыть или создать проект', f: () => go('projects') },
  { g: 'Раздел', t: 'Каталог цен', d: 'общие цены для всех проектов', f: () => go('prices') },
  ...projects().map(p => ({
    g: 'Проект',
    t: p.name,
    d: [p.id === Store.project && 'открыт сейчас', p.closed && 'закрыт', p.note].filter(Boolean).join(', '),
    f() {
      openProject(p.id);
      go('model');
    },
  })),
];

// строки, которые не зависят от расчета; порядок групп задает порядок в списке поиска
export const menuItems = () => [...sectionItems(), ...toolItems(), ...fileItems()];
