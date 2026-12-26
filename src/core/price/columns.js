/* Поиск шапки прайса и колонок: артикул, название, единица, цены */
import { norm } from './text.js';
import { foreign, money, unitIn } from './unit.js';

const PRICE = /ц[иеі]на|вартист|стоимост|розн|роздр|(^|[^а-я])опт|ррц|price/;
/* Порядок важен: "Код товара" - артикул, а не название */
const ROLES = [
  ['price', PRICE],
  ['group', /груп|категор|роздил|раздел/],
  ['art', /артикул|^арт(\.|$)|^sku|vendor/],
  ['code', /^код|[.\s]код$|номенклатурн[а-я]* номер/],
  ['name', /^послуг|^услуг|назв|наимен|найменув|номенклат|^товар|^опис|продукц|^name/],
  ['size', /розмир|размер|формат/],
  ['thick', /товщин|толщин/],
  ['unit', /^(од|ед)(\.|\s|$)|^один|^един|вимир|измер|^unit/],
];

const role = v => {
  const t = norm(v);
  if (!t || t.length > 60 || typeof v === 'number' || money(v)) return null;
  return (ROLES.find(([, re]) => re.test(t)) || [null])[0];
};

/* Обычная покупка в розницу: сначала розничная цена, затем цена без уточнения, в конце оптовая и чужая валюта */
function rank(label) {
  const t = norm(label);
  let r = 4;
  if (/розн|роздр|ррц/.test(t)) r = 5;
  else if (/без (скид|зниж)|стар/.test(t)) r = 3;
  else if (/скид|зниж|акци|розпрод|распрод/.test(t)) r = 2;
  else if (/(^|[^а-я])опт|дилер|партнер/.test(t)) r = 1;
  if (unitIn(label) === 'м2') r -= 0.5;
  return foreign(label) ? r - 10 : r;
}

const text = v => String(v ?? '').trim();
const letter = i => (i > 25 ? String.fromCharCode(64 + Math.floor(i / 26)) : '') + String.fromCharCode(65 + (i % 26));

/* Вторая строка шапки: под общей "Ціна" стоят "роздріб" и "опт" */
function labels(rows, head, width) {
  const top = rows[head] || [],
    next = rows[head + 1] || [],
    filled = next.filter(v => text(v)),
    two =
      filled.length > 0 &&
      !filled.some(v => money(v)) &&
      filled.some(v => /розн|роздр|опт|зниж|скид|грн/.test(norm(v)));
  let last = '';
  const out = Array.from({ length: width }, (_, i) => {
    if (text(top[i])) last = text(top[i]);
    if (!two || !text(next[i])) return text(top[i]);
    const over = text(top[i]) || (PRICE.test(norm(last)) ? last : '');
    return `${over} ${text(next[i])}`.trim();
  });
  return { out, start: head + (two ? 2 : 1) };
}

/* Колонки, предложенные по шапке. head = -1, если шапка не найдена: колонки выбирает пользователь */
export function detect(rows) {
  const width = rows.reduce((a, r) => Math.max(a, r.length), 0);
  for (let head = 0; head < Math.min(rows.length, 80); head++) {
    const found = rows[head].map(role),
      has = r => found.includes(r);
    if (!has('price') || !(has('name') || has('art') || has('code'))) continue;
    const { out, start } = labels(rows, head, width),
      roles = out.map(role),
      at = r => roles.indexOf(r),
      count = i => rows.slice(start, start + 400).filter(r => money(r[i])).length,
      prices = roles
        .map((r, i) => (r === 'price' ? [i, rank(out[i]), count(i)] : null))
        .filter(x => x && x[2])
        .sort((a, b) => b[1] - a[1] || b[2] - a[2]);
    if (!prices.length) continue;
    const cols = { price: prices[0][0] };
    for (const r of ['art', 'code', 'name', 'unit', 'size', 'thick', 'group']) cols[r] = at(r);
    return { start, cols, prices: prices.map(x => x[0]), titles: out.map((t, i) => t || `Колонка ${letter(i)}`) };
  }
  const cols = Object.fromEntries(['art', 'code', 'name', 'unit', 'size', 'thick', 'group', 'price'].map(k => [k, -1]));
  return { start: 0, cols, prices: [], titles: Array.from({ length: width }, (_, i) => `Колонка ${letter(i)}`) };
}
