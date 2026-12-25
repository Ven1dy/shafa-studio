/* Загруженный прайс до переноса в смету: строки файла, подобранные пары, отметки пользователя */
import { Price } from '../../../core/price/index.js';
import { Store } from '../../../base/store/index.js';
import { state } from '../state.js';
import { loadExcel } from '../export/table.js';
import { supplier } from './decor-row.js';
import { priceOf } from './prices.js';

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

/* Название аналога, по которому взята цена по умолчанию */
const analog = d => (d && /^(аналог|Kronospan) /.test(d.as) ? d.as.replace(/, артикул \d+$/, '') : '');

/* Цена, которую пользователь вписал сам, или null */
export const ownPrice = x => Store.num('price-' + x.id, null);

const wanted = x => {
  const d = /^(mat|edge)-/.test(x.id) ? supplier(x.id) : priceOf(x.id, x.n);
  return Price.want({
    id: x.id,
    name: x.n,
    size: x.g === 'Плиты' ? x.w : '',
    unit: x.u,
    art: d?.no || d?.art,
    alt: analog(d),
    old: x.from ? x.from.p : 0,
  });
};

/* Заполняет work.list, work.counts (строк на листе) и work.pairs: x - строка сметы, w - что искать, r - найденная строка или null, on - флажок */
export function match(work) {
  const parts = work.tabs.map((s, i) => Price.items(s, { ...work.maps[i], board: work.board }));
  work.counts = parts.map(p => p.length);
  work.list = parts.flat();
  work.pairs = state.BUY.map(x => {
    const w = wanted(x),
      r = Price.best(w, work.list);
    return { x, w, r, on: !!r?.sure && ownPrice(x) === null, search: null };
  });
}

/* Строка, которую пользователь выбрал поиском. Отмечается, если цену можно перевести в единицу сметы */
export function choose(pair, item) {
  pair.r = { ...Price.judge(pair.w, item), by: 'выбор' };
  pair.on = pair.r.p > 0;
  pair.search = null;
}

/* Отмеченные цены для savePrices. В пояснение входят отличия выбранной строки, пересчет единицы и аналог */
export const picks = work =>
  work.pairs
    .filter(p => p.on)
    .map(({ x, r }) => ({
      id: x.id,
      name: x.n,
      p: r.p,
      text: [
        r.item.name,
        r.item.art && 'арт. ' + r.item.art,
        ...r.no,
        ...r.ask.filter(s => /пересчитано|^аналог/.test(s)),
      ]
        .filter(Boolean)
        .join(', '),
    }));
