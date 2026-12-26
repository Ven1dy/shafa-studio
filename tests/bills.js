/* Сметы для проверки цен: состав шкафа и замены плит. globalThis.window задает файл проверки */
import { WC } from '../src/core/calc/index.js';
import { buyList } from '../src/sections/portal/tabs/buy-list.js';
import { DECORS, unpackM } from '../src/sections/portal/tabs/decor-list.js';
import { hardware } from '../src/sections/portal/tabs/hardware.js';

/* Разный состав, все замены каждой плиты и сочетание трех замен. Раскрой на ключи не влияет */
export const bills = [{}, { drawers: [0, 0], doors: 0, walls: 1 }, { drawers: [5, 2], doors: 2, walls: 2 }].map(p => {
  const b = WC.build(p);
  return { b, sheets: Object.fromEntries(WC.MK.map(k => [k, WC.nest(b.rows, k, 1)])) };
});
export const SWAPS = ['', 'F.w908-B.k003-D.0110', ...DECORS.flatMap(d => ['F', 'B', 'D'].map(k => `${k}.${d.id}`))];

export function bill(M = '', { b, sheets } = bills[0]) {
  WC.swap(unpackM(M));
  const T = WC.totals(b, sheets),
    list = buyList(T, hardware(T));
  WC.swap({});
  return list;
}

export const row = (id, M) => bill(M).find(x => x.id.startsWith(id)).from;
