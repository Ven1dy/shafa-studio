/* Поиск: разделы, детали, листы, инструменты, фурнитура, вещи */
import { WC } from '../../../core/calc/index.js';
import { $ } from '../../../base/lib/dom.js';
import { pl, f1 } from '../../../base/lib/format.js';
import { SH } from '../base.js';
import { drawSheet } from '../tabs/cut.js';
import { share } from './link.js';
import { kS, progress } from '../marks.js';
import { show3d } from '../model/groups.js';
import { go, inModel } from './route.js';
import { state } from '../state.js';
import { openSurvey } from '../survey/dialog.js';
import { Scene } from '../../../three/scene/index.js';
import { Shop } from '../../shop/index.js';
import { whereFound } from '../where/found.js';

export function initSearch() {
  Shop.init({
    key: kS,
    list: SH,
    rows: () => state.b.rows,
    done(i) {
      state.curS = i;
      drawSheet();
      progress();
    },
    search: () => {
      const tl = (k, t) => ({
        g: 'Инструмент',
        t,
        d: '3D-модель',
        f: () => inModel(() => Scene.is(k) || $('tools').querySelector(`[data-t=${k}]`).click()),
      });
      return [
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
          f: () => (go('spec'), $('cons').scrollIntoView()),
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
        { g: 'Инструмент', t: 'Смотреть фильм', d: 'от листа до готового шкафа', f: () => $('toFilm').click() },
        {
          g: 'Инструмент',
          t: 'Разобрать на детали',
          d: '3D-модель',
          f() {
            go('model');
            if ($('boom').value === '0') $('bBoom').click();
          },
        },
        tl('walk', 'Прогулка по комнате'),
        tl('shelf', 'Переставить полки'),
        tl('load', 'Нагрузка на полки'),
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
        tl('led', 'Подсветка'),
        tl('eve', 'Вечерний свет'),
        tl('sun', 'Солнце: время суток'),
        tl('things', 'Вещи в шкафу'),
        tl('where', 'Где что лежит'),
        tl('tape', 'Рулетка'),
        tl('cut', 'Разрез'),
        tl('xray', 'Рентген, крепеж'),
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
        ...SH().map((q, i) => ({
          g: 'Лист',
          t: `Режим цеха: ${WC.sheetName(q)}`,
          d: `${pl(q.s.cuts.length, 'рез', 'реза', 'резов')}, ${pl(q.s.put.length, 'деталь', 'детали', 'деталей')}`,
          f() {
            state.curS = i;
            drawSheet();
            go('cut');
            Shop.open(i);
          },
        })),
        ...state.b.rows.map(r => ({
          g: 'Деталь',
          n: String(r.n),
          t: r.name,
          d: `${f1(r.L)} x ${f1(r.W)} мм, ${r.qty} шт., ${WC.MAT[r.mat].short}`,
          f() {
            show3d(r.n);
            go('model');
          },
        })),
        ...state.HARD.map(h => ({
          g: 'Фурнитура',
          t: h[0],
          d: h[1] + ', ' + h[2],
          f() {
            go('spec');
            const y = [...document.querySelectorAll('#thard tbody tr')].find(x => x.cells[0].textContent === h[0]);
            if (y) {
              y.scrollIntoView({ block: 'center' });
              y.animate([{ background: '#ffb765aa' }, { background: '#ffb76500' }], 1800);
            }
          },
        })),
        ...whereFound(),
      ];
    },
  });
}
