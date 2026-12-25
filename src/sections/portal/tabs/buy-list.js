/* Раздел "Закупка": строки с количеством и ценой по умолчанию */
import { WC } from '../../../core/calc/index.js';
import { state } from '../state.js';
import { priceOf } from './prices.js';

export function buyList() {
  // сколько купить: число после слова "купить", иначе первое число
  const unit = t => (/компл/.test(t) ? 'компл.' : /упаков/.test(t) ? 'упак.' : /туб/.test(t) ? 'туб.' : 'шт.'),
    qty = t => +(/купить (\d+)/.exec(t) || /(\d+) упаков/.exec(t) || /^(\d+)/.exec(t) || [0, 1])[1],
    c = state.T.cuts,
    sum = (l, f) => l.reduce((a, x) => a + f(x), 0),
    r0 = v => Math.ceil(v),
    board = c.filter(x => x.k !== 'H'),
    back = c.filter(x => x.k === 'H');
  return [
    ...c.map(x => ({
      id: 'mat-' + x.k,
      g: 'Плиты',
      n: WC.MAT[x.k].name,
      w: `${WC.MAT[x.k].L} x ${WC.MAT[x.k].W} мм, ${WC.MAT[x.k].use}`,
      q: x.sheets,
      u: 'лист',
    })),
    ...state.T.edges.map(e => ({ id: 'edge-' + e.k, g: 'Кромка', n: e.name, w: 'с запасом 10 %', q: e.buy, u: 'м' })),
    ...state.HARD.map((h, i) => ({
      id: 'hw-' + (i + 1),
      g: 'Фурнитура и крепеж',
      n: h[0],
      w: h[2],
      q: qty(h[1]),
      u: unit(h[1]),
    })),
    {
      id: 'job-cut',
      g: 'Работы, если заказываете в цехе',
      n: 'Распил ЛДСП',
      w: 'длина всех резов',
      q: r0(sum(board, x => x.len)),
      u: 'м',
    },
    {
      id: 'job-cut-H',
      g: 'Работы, если заказываете в цехе',
      n: 'Распил ХДФ',
      w: 'длина всех резов',
      q: r0(sum(back, x => x.len)),
      u: 'м',
    },
    {
      id: 'job-edge',
      g: 'Работы, если заказываете в цехе',
      n: 'Поклейка кромки',
      w: 'по длине кромки на деталях',
      q: r0(state.T.edges.reduce((a, e) => a + e.m, 0)),
      u: 'м',
    },
    {
      id: 'job-hole',
      g: 'Работы, если заказываете в цехе',
      n: 'Сверление',
      w: 'все отверстия по картам',
      q: state.T.drilled,
      u: 'отв.',
    },
  ].map(x => ({ ...x, from: priceOf(x.id, x.n) }));
}
