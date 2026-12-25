/* Работы: текст запроса в цех с размерами отверстий */
import { f1 } from '../../../base/lib/format.js';
import { state } from '../state.js';
import { inShop } from './jobs.js';

const hole = h => `  ${h.n}: ${f1(h.d)} мм, ${h.t ? `глубина ${h.t} мм` : 'насквозь'}, ${h.qty} отв.`;

/* list - работы от jobSums */
export function shopText(list) {
  const shop = list.filter(j => !j.own),
    own = list.filter(j => j.own && !j.kinds.length),
    skip = state.T.holes.filter(h => !inShop(h.k));
  if (!shop.length) return 'Все работы делаю сам, в цехе ничего не заказываю.';
  return [
    'Здравствуйте! Посчитайте, пожалуйста, работы:',
    ...shop.flatMap(j => [`- ${j.name}: ${j.q} ${j.u}`, ...j.kinds.map(hole)]),
    ...(own.length ? ['', 'Делаю сам, в заказ не включать:', ...own.map(j => `- ${j.name}: ${j.q} ${j.u}`)] : []),
    ...(skip.length ? ['', 'Эти отверстия есть на картах, но сверлить их не нужно:', ...skip.map(hole)] : []),
  ].join('\n');
}
