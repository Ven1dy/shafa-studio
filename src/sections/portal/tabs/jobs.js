/* Работы: выбор "цех или сам" из Store и суммы */
import { state } from '../state.js';
import { holeInShop, jobLines, jobList, parseOwn } from './jobs-calc.js';
import { priced } from './decor-row.js';
import { JOBS } from './jobs-kinds.js';
import { savedBill } from '../catalog/bill.js';
import { Store } from '../../../base/store/index.js';

const KEY = 'jobs-own';
const own = () => parseOwn(Store.get(KEY));

/* Выбор одной строкой: по ней видно, что смету надо собрать заново */
export const ownKey = () => [...own()].join();

export const setOwn = ids => Store.set(KEY, [...ids].join());

/* Меняет выбор одной работы. Набор берется из Store, а не из списка на экране:
   в списке нет работ с нулевым объемом, например петель при составе без дверей */
export function pickOwn(id, on) {
  const ids = own();
  if (on) ids.add(id);
  else ids.delete(id);
  setOwn(ids);
}

/* Отдается ли вид отверстия (ключ WC.KIND) в цех */
export const inShop = kind => holeInShop(kind, own());

/* Работы заказчика, кроме отверстий: { id, name, q, u } */
export const ownWorks = () => jobList(state.T, own()).filter(j => j.own && !j.kinds.length);

/* Строки сметы: только работы цеха */
export const shopLines = T => jobLines(jobList(T, own()));

/* Работы текущего расчета с ценами */
function counted(price) {
  const p = Object.fromEntries(jobLines(jobList(state.T, new Set())).map(x => [x.id, price(priced(x))]));
  return jobList(state.T, own()).map(j => ({ ...j, p: p[j.line] }));
}

/* Работы закрытого проекта: объем, цена и выбор сохранены, описание и инструмент берутся из кода */
const kept = jobs =>
  jobs.map(j => ({ how: '', tools: [], level: 'yes', kinds: [], ...JOBS.find(x => x.id === j.id), ...j }));

/* Работы с ценой и суммой. price - цена строки сметы, 0 - цены нет */
export function jobSums(price) {
  const saved = savedBill(),
    list = (saved ? kept(saved.jobs) : counted(price)).map(j => ({ ...j, sum: j.p * j.q })),
    total = l => l.reduce((a, j) => a + j.sum, 0);
  return { list, shop: total(list.filter(j => !j.own)), saved: total(list.filter(j => j.own)) };
}
