/* Загруженный прайс до переноса в каталог: строки файла, подобранные пары, отметки пользователя, запись цен */
import { packRate } from '../../../core/catalog/index.js';
import { Price } from '../../../core/price/index.js';
import { Store } from '../../../base/store/index.js';
import { loadExcel } from '../export/table.js';
import { today } from '../projects/list.js';
import { goods } from './goods.js';
import { wants } from './load-want.js';
import { catalogPrice, ownRate } from './rates.js';

const MANUAL = 'вписана вручную'; // источник цены, которую пользователь изменил на странице каталога
const MAX = 30e6; // байт

/* Возвращает { name, tabs, maps } или строку с причиной отказа */
export async function readFile(file) {
  if (file.size > MAX) return 'Файл больше 30 МБ. Сохраните из него только нужные листы.';
  const bytes = await file.arrayBuffer(),
    what = Price.sort(bytes);
  if (!what) return file.size ? 'Это не таблица. Нужен файл XLSX, XLS или CSV.' : 'Файл пустой.';
  let XLSX = null;
  if (what !== 'text')
    try {
      await loadExcel();
      XLSX = window.XLSX;
    } catch (e) {
      return 'Не загрузилась библиотека Excel. Проверьте интернет или сохраните прайс как CSV.';
    }
  try {
    const tabs = Price.sheets(bytes, XLSX);
    if (!tabs.some(s => s.rows.some(r => r.length > 1))) return 'В файле нет таблицы с колонками.';
    return { name: file.name, tabs, maps: tabs.map(s => Price.detect(s.rows)), board: '' };
  } catch (e) {
    return /password|encrypt/i.test(e.message)
      ? 'Файл защищен паролем. Снимите защиту и загрузите снова.'
      : 'Файл не прочитан: он поврежден или это не таблица.';
  }
}

/* Цена каталога, которую пользователь вписал сам, или null */
const manual = key => {
  const r = ownRate(key);
  return r?.src === MANUAL ? r.p : null;
};

/* Строка прайса для товара. Есть строка с артикулом товара - остальные не рассматриваются. Строка неизвестного вида
   показывается, только если ее цена переводится в единицу товара и близка к прежней */
function rowFor(w, list) {
  const same = list.filter(i => w.arts.some(a => i.arts.includes(a))),
    r = (same.length && Price.best(w, same)) || Price.best(w, list),
    far = r && (!r.p || r.ask.some(s => s.startsWith('цена сильно')));
  return r && r.by !== 'артикул' && !r.item.t.kind && far ? null : r;
}

/* Товар с артикулом отмечается только по артикулу: другой артикул - другой товар с похожим названием */
const certain = (x, r) => !!r?.sure && (!x.art || r.by === 'артикул');

/* Заполняет work.list, work.counts (строк на листе) и work.pairs: x - товар каталога, w - что искать, r - найденная
   строка или null, on - флажок, own - цена, вписанная вручную, или null */
export function match(work) {
  const parts = work.tabs.map((s, i) => Price.items(s, { ...work.maps[i], board: work.board })),
    want = wants();
  work.counts = parts.map(p => p.length);
  work.list = parts.flat();
  work.pairs = goods().map(x => {
    const w = want(x),
      r = rowFor(w, work.list),
      own = manual(x.key);
    return { x, w, r, own, on: certain(x, r) && own === null, search: null };
  });
}

/* Строка, которую пользователь выбрал поиском. Отмечается, если цену можно перевести в единицу товара */
export function choose(pair, item) {
  pair.r = { ...Price.judge(pair.w, item), by: 'выбор' };
  pair.on = pair.r.p > 0;
  pair.search = null;
}

/* Цена вписана вручную после открытия файла: флажок снимается. Возвращает true, если такие товары есть */
export function recheck(work) {
  let hit = false;
  for (const pair of work.pairs) {
    const own = manual(pair.x.key);
    if (own === pair.own) continue;
    if (own !== null) pair.on = false;
    pair.own = own;
    hit = true;
  }
  return hit;
}

/* Источник цены: файл и строка прайса, отличия выбранной строки, пересчет единицы */
const source = (file, { item, no, ask }) =>
  [
    `${file.slice(0, 80)}: ${item.name}`,
    item.art && 'арт. ' + item.art,
    ...no,
    ...ask.filter(s => /пересчитано/.test(s)),
  ]
    .filter(Boolean)
    .join(', ')
    .slice(0, 200);

/* Записывает отмеченные цены в каталог одним изменением хранилища. Цена, равная цене прайса в коде, хранится там же:
   своя запись удаляется, как при вводе вручную. Возвращает { count, other }, other - сколько цен стали другими */
export function transfer(work) {
  const list = work.pairs.filter(p => p.on && p.r?.p > 0),
    date = today(),
    other = list.filter(({ x, r }) => r.p !== catalogPrice(x.key)).length;
  Store.shared.put(
    Object.fromEntries(
      list.map(({ x, r }) => [
        'cat-' + x.key,
        r.p === x.p ? null : packRate({ p: r.p, date, src: source(work.name, r) }),
      ]),
    ),
  );
  return { count: list.length, other };
}
