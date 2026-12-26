/* Цены из файла, загруженного в проект до появления каталога: чтение, источник цены строки сметы, удаление */
import { Price } from '../../../core/price/index.js';
import { Store } from '../../../base/store/index.js';

/* Новых записей нет: прайс из файла пополняет каталог, catalog/load.js. Прежние записи действуют в своих проектах.
   pfile: { files: [[имя, дата]], lines: { название позиции: { p, f, t } }, own: { id строки сметы: цена } }, где
   p - цена, f - номер файла, t - строка прайса, own - цены пользователя, которые заменила цена из файла.
   Ключ строки - название: по нему цену находит и замена плит. Ключ own - id: у двух строк сметы бывает одно
   название, а у одной строки оно меняется вместе с декором. В записях первой версии own - число в строке lines.
   pfile-arts: { артикул: цена } */
const LINES = 'pfile',
  ARTS = 'pfile-arts';
const memo = {};

const plain = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : null);
const ID = /^[\w-]{1,80}$/;
/* Цена пользователя: 0 допустим, так записано очищенное поле цены */
const mine = p => typeof p === 'number' && isFinite(p) && p >= 0;

/* Запись приводится к формату: из файла копии данных может прийти любое значение */
function shape(key, v) {
  if (!plain(v) || key === ARTS) return plain(v);
  const files = (Array.isArray(v.files) ? v.files : []).map(f => (Array.isArray(f) ? f : []).map(String)),
    lines = Object.fromEntries(Object.entries(plain(v.lines) || {}).filter(([, l]) => plain(l))),
    own = Object.fromEntries(Object.entries(plain(v.own) || {}).filter(([id, p]) => ID.test(id) && mine(p)));
  return { files, lines, own };
}

function read(key) {
  const raw = Store.get(key) || '';
  if (memo[key]?.raw !== raw) {
    let value = null;
    try {
      value = shape(key, JSON.parse(raw));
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
  const [file = 'прайс', date = ''] = data.files[line.f] || [];
  return { p: line.p, file, as: `из файла ${file}, ${date}: ${line.t}` };
}

/* { files, count } для строки состояния или null */
export function loaded() {
  const data = read(LINES);
  return data ? { files: data.files, count: Object.keys(data.lines).length } : null;
}

export const stamp = () => (Store.get(LINES) || '') + (Store.get(ARTS) || '');

/* Удаление цен файла. Цена пользователя, которую заменил файл, возвращается, если он не вписал новую.
   Цены хранятся по id строки: позиции может не быть в текущей смете при другом составе или плитах.
   buyList нужен записям первой версии: в них цена записана по названию позиции */
export function dropPrices(buyList) {
  const data = read(LINES),
    back = { ...data?.own };
  for (const x of buyList) {
    const old = data?.lines[x.n]?.own;
    if (!(x.id in back) && mine(old)) back[x.id] = old;
  }
  for (const id in back) if (Store.num('price-' + id, null) === null) Store.set('price-' + id, back[id]);
  Store.set(ARTS, null);
  Store.set(LINES, null);
}
