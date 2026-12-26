/* Цена товара: сначала зафиксированная в проекте, затем из общего каталога */
import { carried, changed, packFix, packRate, readFix, readRate } from '../../../core/catalog/index.js';
import { Store } from '../../../base/store/index.js';
import { current, projectOf, saveProject, today } from '../projects/list.js';
import { BILL } from './bill.js';
import { goodOf, goods, pastKeys } from './goods.js';
import { MOVED } from './moved.js';

const FIX = 'fix';
const RETRY = 3; // попыток записать одни и те же цены
let memo = { text: null, fix: null };
let last = { text: '', count: 0 }; // последняя автоматическая фиксация

/* Прежние ключи записи каталога. Ключ, под которым остался другой товар, не входит: запись принадлежит ему */
const pastRates = key => pastKeys(key).filter(k => !goodOf(k));

/* Запись каталога { p, date, src } или null, если действует цена из прайса в коде */
export const ownRate = key =>
  [key, ...pastRates(key)].map(k => readRate(Store.shared.get('cat-' + k))).find(Boolean) || null;

export const catalogPrice = key => ownRate(key)?.p || goodOf(key)?.p || 0;

/* Меняет общий каталог. Цены открытых проектов при этом остаются прежними. p = 0 возвращает цену из прайса в коде */
export function setRate(key, p, src) {
  Store.shared.set('cat-' + key, p > 0 ? packRate({ p, date: today(), src }) : null);
  // запись по прежнему ключу заменена новой или отменена вместе с ней
  for (const k of pastRates(key)) Store.shared.set('cat-' + k, null);
}

/* Цены проекта { date, rates } или null, если еще не зафиксированы */
export function fixed() {
  const text = Store.get(FIX);
  if (memo.text !== text) {
    const fix = readFix(text);
    memo = { text, fix: fix && { ...fix, rates: carried(fix.rates, MOVED) } };
  }
  return memo.fix;
}

/* Цена для сметы: { p, fixed, date, src } или null. Закрытый проект новых цен из каталога не получает */
export function rateOf(key) {
  const fix = fixed(),
    p = fix?.rates[key];
  if (p) return { p, fixed: true, date: fix.date, src: '' };
  if (current().closed) return null;
  const now = catalogPrice(key);
  return now ? { p: now, fixed: false, date: ownRate(key)?.date || '', src: ownRate(key)?.src || '' } : null;
}

const save = (rates, date) => Store.set(FIX, packFix({ date, rates }));

/* Если база отклоняет запись, прежние данные приходят снова и вызывают новую фиксацию: число попыток ограничено */
function again(text) {
  last = last.text === text ? { text, count: last.count + 1 } : { text, count: 1 };
  return last.count <= RETRY;
}

/* Фиксирует цены всех товаров каталога, чтобы замена плит в проекте тоже считалась по ним. Записанные цены не меняются:
   добавляются только товары, у которых цены в проекте еще не было. В удаленный проект записи не добавляются */
export function ensureFix() {
  if (!Store.ready || !projectOf(Store.project) || current().closed) return;
  const fix = fixed(),
    add = goods()
      .filter(g => !fix?.rates[g.key])
      .map(g => [g.key, catalogPrice(g.key)])
      .filter(([, p]) => p > 0);
  if (!add.length) return;
  const rates = { ...fix?.rates, ...Object.fromEntries(add) },
    date = fix?.date || today();
  if (again(Store.project + packFix({ date, rates }))) save(rates, date);
}

/* Товары, цена которых в каталоге другая: [{ key, was, now }]. keys - по умолчанию весь каталог */
export const newer = (keys = goods().map(g => g.key)) =>
  changed(fixed() || { rates: {} }, keys, catalogPrice).filter(() => !current().closed);

/* Берет из каталога текущие цены указанных товаров */
export function refix(keys) {
  if (!Store.ready || current().closed) return;
  const now = Object.fromEntries(keys.map(k => [k, catalogPrice(k)]).filter(([, p]) => p > 0));
  save({ ...fixed()?.rates, ...now }, today());
}

/* Закрытие фиксирует и цены, которых в проекте еще не было. Дата прежних цен сохраняется. bill - смета от packBill.
   Дата закрытия записывается последней: на другом устройстве закрытый проект сразу получает свою смету */
export function closeProject(bill = null) {
  if (!Store.ready) return;
  const fix = fixed(),
    all = Object.fromEntries(goods().map(g => [g.key, catalogPrice(g.key)]));
  save({ ...all, ...fix?.rates }, fix?.date || today());
  Store.set(BILL, bill);
  saveProject(Store.project, { closed: today() });
}

export function reopenProject() {
  saveProject(Store.project, { closed: '' });
  Store.set(BILL, null);
}
