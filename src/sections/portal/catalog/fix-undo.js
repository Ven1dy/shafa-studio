/* Отмена обновления цен проекта: прежние цены хранятся, пока открыта страница */
import { Store } from '../../../base/store/index.js';
import { packFix } from '../../../core/catalog/index.js';
import { fixed, refix } from './rates.js';

let past = []; // обновления по порядку: { date, was, now }, was и now - цены по ключам товаров

/* Цены могли обновить на другом устройстве: тогда прежние цены не возвращаются */
export const canUndo = () => {
  const rates = fixed()?.rates,
    last = past.at(-1);
  return !!(rates && last) && Object.keys(last.now).every(k => rates[k] === last.now[k]);
};

/* При смене проекта прежние цены недействительны */
export function forgetPast() {
  past = [];
}

/* Берет цены из каталога и запоминает прежние */
export function refixWithUndo(keys) {
  const { date, rates } = fixed();
  refix(keys);
  const now = fixed().rates;
  past.push({
    date,
    was: Object.fromEntries(keys.map(k => [k, rates[k] || 0])),
    now: Object.fromEntries(keys.map(k => [k, now[k]])),
  });
}

export function undoLast() {
  const { date, was } = past.pop(),
    rates = { ...fixed().rates };
  for (const k in was) {
    if (was[k]) rates[k] = was[k];
    else delete rates[k];
  }
  Store.set('fix', packFix({ date, rates }));
}
