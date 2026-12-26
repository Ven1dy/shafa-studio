/* Поиск: строки разделов, инструментов и файлов */
import { $ } from '../../../base/lib/dom.js';
import { share } from './link.js';
import { go } from './route.js';
import { openSurvey } from '../survey/dialog.js';
import { Scene } from '../../../three/scene/index.js';

// Действие f в разделе 3D-модели. Раздел становится видимым в обработчике hashchange,
// до этого у сцены нет размера для расчета камеры
const onModel = f => {
  go('model');
  if ($('p-model').hidden) addEventListener('hashchange', f, { once: true });
  else f();
};

// инструмент 3D-модели: кнопка нажимается, только если инструмент выключен
const toolItem = (k, t) => ({
  g: 'Инструмент',
  t,
  d: '3D-модель',
  f: () =>
    onModel(() => {
      if (!Scene.is(k)) $('tools').querySelector(`[data-t=${k}]`).click();
    }),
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
    f() {
      go('spec');
      $('cons').scrollIntoView();
    },
  },
  {
    g: 'Раздел',
    t: 'Размеры под замер',
    d: 'ширина ниши, высота, левая панель',
    f() {
      go('spec');
      $('pW').scrollIntoView({ block: 'center' });
      $('pW').focus();
    },
  },
];

const toolItems = () => [
  { g: 'Инструмент', t: 'Смотреть фильм', d: 'от листа до готового шкафа', f: () => $('toFilm').click() },
  {
    g: 'Инструмент',
    t: 'Разобрать на детали',
    d: '3D-модель',
    f: () =>
      onModel(() => {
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
    f() {
      go('spec');
      $('fcB').scrollIntoView({ block: 'center' });
    },
  },
  toolItem('led', 'Подсветка'),
  toolItem('eve', 'Вечерний свет'),
  toolItem('things', 'Вещи в шкафу'),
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

// строки, которые не зависят от расчета; порядок групп задает порядок в списке поиска
export const menuItems = () => [...sectionItems(), ...toolItems(), ...fileItems()];
