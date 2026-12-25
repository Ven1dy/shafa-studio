/* Цены из загруженного файла прайса: хранение, источник цены для строки сметы, поиск по артикулу */
import { Price } from '../../../core/price/index.js';
import { Store } from '../../../base/store/index.js';

/* pfile: { files: [[имя, дата]], lines: { название позиции: { p, f, t, own } } }, где p - цена, f - номер файла,
   t - строка прайса, own - цена пользователя, которую заменила цена из файла. pfile-arts: { артикул: цена }.
   Ключ строки - название, а не id: номера hw-1, hw-2 меняются вместе со списком фурнитуры */
const LINES = 'pfile',
  ARTS = 'pfile-arts',
  LIMIT = 4000; // артикулов, около 60 КБ
const memo = {};

function read(key) {
  const raw = Store.get(key) || '';
  if (memo[key]?.raw !== raw) {
    let value = null;
    try {
      value = JSON.parse(raw);
    } catch (e) {}
    memo[key] = { raw, value };
  }
  return memo[key].value;
}

const good = p => (typeof p === 'number' && p > 0 && isFinite(p) ? p : null);

/* Цена по артикулу Kronas (лист плиты или метр кромки) или null, если файла нет или артикул не найден */
export const filePrice = art => good(read(ARTS)?.[Price.code(art)]);

/* Источник цены для строки сметы, те же поля, что у priceOf: p - цена, as - пояснение */
export function fileSource(name) {
  const data = read(LINES),
    line = data?.lines?.[name];
  if (!line || !good(line.p)) return null;
  const [file, date] = data.files?.[line.f] || ['прайс', ''];
  return { p: line.p, file, as: `из файла ${file}, ${date}: ${line.t}` };
}

/* { files, count } для строки состояния или null */
export function loaded() {
  const data = read(LINES);
  return data?.files ? { files: data.files, count: Object.keys(data.lines || {}).length } : null;
}

export const stamp = () => (Store.get(LINES) || '') + (Store.get(ARTS) || '');

/* picks - [{ id, name, p, text }]. Позиции, которых нет в picks, сохраняют прежнюю цену */
export function savePrices(file, picks, arts) {
  const old = read(LINES),
    date = new Date().toLocaleDateString('ru-RU'),
    lines = { ...old?.lines },
    files = [...(old?.files || []), [file.slice(0, 80), date]],
    own = {};
  for (const x of picks) {
    const mine = Store.num('price-' + x.id, null) ?? lines[x.name]?.own;
    lines[x.name] = { p: x.p, f: files.length - 1, t: x.text.slice(0, 300), ...(mine == null ? {} : { own: mine }) };
    own[x.id] = null;
  }
  /* файлы, на которые больше не ссылается ни одна цена, удаляются из списка */
  const used = [...new Set(Object.values(lines).map(l => l.f))].sort((a, b) => a - b);
  for (const l of Object.values(lines)) l.f = used.indexOf(l.f);
  /* новый прайс идет первым: при превышении предела отбрасываются артикулы прежних файлов */
  const all = Object.entries({ ...arts, ...read(ARTS), ...arts }).slice(0, LIMIT);
  Store.set(LINES, JSON.stringify({ files: used.map(i => files[i]), lines }));
  Store.set(ARTS, all.length ? JSON.stringify(Object.fromEntries(all)) : null);
  for (const id in own) Store.set('price-' + id, null);
}

/* Удаление цен файла. Цена пользователя, которую заменил файл, возвращается, если он не вписал новую */
export function dropPrices(buyList) {
  const lines = read(LINES)?.lines || {};
  for (const x of buyList) {
    const own = lines[x.n]?.own;
    if (own != null && Store.num('price-' + x.id, null) === null) Store.set('price-' + x.id, own);
  }
  Store.set(ARTS, null);
  Store.set(LINES, null);
}
