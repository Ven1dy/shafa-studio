/* Загрузка прайса: разметка выбора колонок и таблицы сравнения цен */
import { esc, pl } from '../../../base/lib/format.js';
import { Price } from '../../../core/price/index.js';
import { catalogPrice } from './rates.js';

const num = v => v.toLocaleString('ru-RU', { maximumFractionDigits: 4 }).replace(/\s/g, ' ');
const FIELDS = [
  ['art', 'Артикул'],
  ['name', 'Название'],
  ['unit', 'Единица'],
  ['price', 'Цена'],
];
const cut = s => (s.length > 44 ? s.slice(0, 42) + '...' : s);

/* Название колонки и первое значение под шапкой */
function options(tab, map, chosen) {
  const sample = i => String(tab.rows.slice(map.start).find(r => String(r[i] ?? '').trim())?.[i] ?? '');
  return (
    `<option value="-1">нет</option>` +
    map.titles
      .map((t, i) => {
        const s = sample(i);
        return `<option value="${i}"${i === chosen ? ' selected' : ''}>${i + 1}. ${esc(cut(t + (s ? `: ${s}` : '')))}</option>`;
      })
      .join('')
  );
}

const shown = (map, f) => (f === 'art' && map.cols.art < 0 ? map.cols.code : map.cols[f]);

export function columns(work) {
  const lost = work.maps.some(m => m.cols.price < 0),
    noUnit = work.list.some(i => !i.unit && ['dsp', 'hdf', 'mdf'].includes(i.t.kind)) || work.board;
  return `<details class="pf-cols"${work.list.length && !work.open ? '' : ' open'}><summary>Колонки прайса</summary>
<p class="mut small">${lost ? 'Не на всех листах найдена шапка. Укажите колонки с названием или артикулом и с ценой. ' : ''}Если в прайсе несколько цен, выберите ту, по которой покупаете.</p>
${work.tabs
  .map((tab, i) => {
    const map = work.maps[i],
      count = work.counts[i];
    return `<fieldset data-tab="${i}"><legend>${esc(tab.name || 'Таблица')}: ${pl(count, 'строка с ценой', 'строки с ценой', 'строк с ценой')}</legend>${FIELDS.map(([f, t]) => `<label>${t}<select data-col="${f}">${options(tab, map, shown(map, f))}</select></label>`).join('')}</fieldset>`;
  })
  .join('')}
${noUnit ? `<label class="pf-board">Цена плит без единицы указана за<select id="pfBoard">${['', 'лист', 'м2'].map(v => `<option value="${v}"${v === work.board ? ' selected' : ''}>${v || 'не знаю'}</option>`).join('')}</select></label>` : ''}</details>`;
}

const notes = ({ x, r, own }) => {
  const vague = r && !r.sure && r.by !== 'выбор' && !r.no.length && !r.ask.length;
  return [
    ...(own === null ? [] : [`цена ${num(own)} вписана вручную: отметьте, чтобы заменить ее`]),
    ...(r && x.art && r.by === 'название' ? [`артикул другой, у товара каталога ${x.art}`] : []),
    ...(r ? [...r.no, ...r.ask] : []),
    ...(vague ? ['сверьте название: совпадение неполное'] : []),
  ];
};

function search(pair, list) {
  const hits = Price.find(pair.search, list);
  return `<div class="pf-s"><input type="search" data-q autocomplete="off" value="${esc(pair.search)}" placeholder="Название или артикул из прайса" aria-label="Найти строку прайса"><div>${hits
    .map(
      it =>
        `<button data-hit="${list.indexOf(it)}"><span>${esc(it.name)}</span><small>${esc([it.art && 'арт. ' + it.art, `${num(it.p)} ${it.cur || 'грн'}${it.unit ? ' за ' + it.unit : ', единица не указана'}`].filter(Boolean).join(', '))}</small></button>`,
    )
    .join('')}${pair.search.trim() && !hits.length ? '<p class="mut small">Ничего не найдено.</p>' : ''}</div></div>`;
}

function pairRow(pair, i, list) {
  const { x, r, on } = pair,
    old = catalogPrice(x.key),
    warn = r || pair.own !== null ? notes(pair) : [],
    ready = r && r.p > 0;
  return `<div class="pf-row" data-i="${i}">${ready ? `<input type="checkbox" data-on aria-label="${esc(x.name)}: взять цену из файла"${on ? ' checked' : ''}>` : '<span></span>'}
<div><span>${esc(x.name)}</span><small>${esc(x.group)}</small></div>
<div>${r ? `<span>${esc(r.item.name)}</span><small>${esc([r.item.art && 'арт. ' + r.item.art, r.item.where, r.by === 'выбор' ? '' : 'найдено по ' + (r.by === 'артикул' ? 'артикулу' : 'названию')].filter(Boolean).join(', '))}</small>` : '<span class="mut">Подходящей строки нет</span>'}${warn.length ? `<small class="pf-w">${esc(warn.join('; '))}</small>` : ''}<button data-find aria-expanded="${pair.search !== null}">${r ? 'Другая строка' : 'Найти в прайсе'}</button></div>
<div class="pf-p"><small>${old ? `в каталоге ${num(old)}` : 'в каталоге цены нет'}</small>${ready ? `<b>${num(r.p)} грн</b><small>за ${esc(x.unit)}</small>` : ''}</div>
${pair.search === null ? '' : search(pair, list)}</div>`;
}

export function pairs(work) {
  const row = p => pairRow(p, work.pairs.indexOf(p), work.list),
    has = work.pairs.filter(p => p.r || p.search !== null),
    none = work.pairs.filter(p => !has.includes(p));
  return `${has.map(row).join('')}${none.length ? `<details class="pf-none"${work.none ? ' open' : ''}><summary>Не найдено: ${none.length}</summary>${none.map(row).join('')}</details>` : ''}`;
}
