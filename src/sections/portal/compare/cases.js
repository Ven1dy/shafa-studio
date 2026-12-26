/* Сравнение вариантов: сохраненные размеры и стоимость каждого варианта */
import { MK } from '../../../core/calc/constants.js';
import { WC } from '../../../core/calc/index.js';
import { Store } from '../../../base/store/index.js';
import { packMix, unpackMix } from '../mix.js';
import { nestOf } from '../keep.js';
import { ownKey } from '../offcut/list.js';
import { good } from '../links/guest.js';
import { buyList } from '../tabs/buy-list.js';
import { packM, unpackM } from '../tabs/decor-list.js';
import { hardware } from '../tabs/hardware.js';
import { state } from '../state.js';

const KEYS = ['var-1', 'var-2', 'var-3'];

/* Запись: "ниша|верх фальшпанели|левая панель|полки слева|полки справа|замены плит|состав". Последних полей может не быть: плиты и состав исходные */
function pack(p) {
  const mix = packMix(p) === packMix({}) ? [] : [packMix(p)],
    M = p.M || mix.length ? [p.M || ''] : [];
  return [p.niche, p.H, p.P, ...p.S.map(l => l.join()), ...M, ...mix].join('|');
}

function unpack(text) {
  if (typeof text !== 'string') return null;
  const [niche, H, P, left = '', right = '', M, mix] = text.split('|'),
    p = { niche: +niche, H: +H, P: +P, S: [left, right].map(l => l.split(',').map(Number)), M: packM(unpackM(M)) };
  return unpackMix(mix) && good(Object.assign(p, unpackMix(mix))) ? p : null;
}

export const cases = () => KEYS.map(key => ({ key, p: unpack(Store.get(key)) })).filter(c => c.p);

/* Возвращает текст для пользователя */
export function keepCase(p) {
  const list = cases(),
    free = KEYS.find(key => !list.some(c => c.key === key));
  if (list.some(c => pack(c.p) === pack(p))) return 'Этот вариант уже сохранен.';
  if (!free) return `Сохранено ${KEYS.length} варианта, больше не помещается. Удалите лишний.`;
  Store.set(free, pack(p));
  return 'Вариант сохранен. Измените размеры, полки или состав, и здесь появится разница.';
}

const memo = {};

/* Расчет варианта: b, T, list - строки закупки, short - названия плит. Плиты варианта действуют только на время расчета.
   Хранятся детали и раскрой, строки закупки собираются заново: цены и выбор работ могли измениться */
export function count(p) {
  WC.swap(unpackM(p.M));
  try {
    const c = (memo[pack(p) + '#' + ownKey()] ||= (() => {
      const b = WC.build(p);
      return { b, T: WC.totals(b, Object.fromEntries(MK.map(k => [k, nestOf(b, k)]))) };
    })());
    return { ...c, list: buyList(c.T, hardware(c.T)), short: Object.fromEntries(MK.map(k => [k, WC.MAT[k].short])) };
  } finally {
    WC.swap(unpackM(state.b.p.M));
  }
}
