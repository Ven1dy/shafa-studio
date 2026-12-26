/* Состав шкафа в настройках: запись, чтение, описание словами */
import { WC } from '../../core/calc/index.js';
import { pl } from '../../base/lib/format.js';
import { Store } from '../../base/store/index.js';
import { Verify } from '../../core/verify/index.js';

/* Поля состава из размеров проекта. В старых ссылках и записях их нет, тогда состав исходный */
export const mixOf = p => {
  const { drawers, walls, doors } = Object.assign({}, WC.MIX, p);
  return { drawers, walls, doors };
};

// состав хранится строкой "5.5.1.2": ящики слева, справа, перегородки, двери
export const packMix = p => {
  const m = mixOf(p);
  return [...m.drawers, m.walls, m.doors].join('.');
};

/* Обратное чтение, null - запись повреждена. Нет записи - состав исходный */
export const unpackMix = text => {
  const v = /^(\d)\.(\d)\.(\d)\.(\d)$/.exec(text);
  return v ? { drawers: [+v[1], +v[2]], walls: +v[3], doors: +v[4] } : text ? null : mixOf({});
};

export const readMix = niche => {
  const m = unpackMix(Store.get('mix'));
  return m && !Verify.mixWhy({ niche, ...m }) ? m : mixOf({});
};

/* Запись состава для Store, null - состав исходный */
export const mixRecord = p => (packMix(p) === packMix({}) ? null : packMix(p));
export const saveMix = p => Store.set('mix', mixRecord(p));

const base = new Map(); // расчеты для двух наборов полок: исходного и текущего

/* Расчет исходного состава при тех же размерах и высотах полок */
export function usual({ niche, H, P, S }) {
  const p = { niche, H, P, S },
    key = JSON.stringify(p);
  if (!base.has(key)) {
    if (base.size > 3) base.clear();
    base.set(key, WC.build(p));
  }
  return base.get(key);
}

const boxes = n => (n ? pl(n, 'ящик', 'ящика', 'ящиков') : 'без ящиков');

/* Чем состав отличается от исходного, пустая строка - ничем */
export const mixText = p => {
  const { drawers, walls, doors } = mixOf(p),
    [l, r] = drawers;
  return [
    String(drawers) === String(WC.MIX.drawers) ? '' : `слева ${boxes(l)}, справа ${boxes(r)}`,
    walls === WC.MIX.walls ? '' : walls ? pl(walls, 'перегородка', 'перегородки', 'перегородок') : 'без перегородки',
    doors ? '' : 'без дверей',
  ]
    .filter(Boolean)
    .join(', ');
};

/* Состав одной строкой для таблицы сравнения */
export const mixLine = p => {
  const { drawers, walls, doors } = mixOf(p);
  return `ящиков слева ${drawers[0]}, справа ${drawers[1]}; перегородок ${walls}; дверей ${doors}`;
};
