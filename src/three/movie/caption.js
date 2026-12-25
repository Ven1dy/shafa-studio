/* Подписи и счетчики фильма */
import { WC } from '../../core/calc/index.js';
import { Draw } from '../../view/draw/index.js';
import { prog } from './frame/motion.js';
import { K } from './scene.js';
import { state } from './state.js';
import { CUT0, FLIP } from './timeline.js';

/* Подпись сцены: заголовок, пояснение, счетчик, единица */
export function caption(t, sc, mm, nh) {
  // подпись
  const T0 = state.L.tot,
    step = state.L.adds.reduce((a, i) => (t >= state.L.st[i][0] ? i : a), state.L.adds[0]),
    land = state.L.X.filter(i => t > i.ts + 0.9).length,
    W = K.b.p.niche,
    H = K.b.p.H,
    nc = state.L.bs.reduce((a, o) => a + Math.floor(t < CUT0 ? 0 : prog(o, t) + 1e-6), 0),
    fm = v => Draw.f1(v);
  const pl = (n, a, b, c) => {
      const m = n % 100,
        k = n % 10;
      return m > 10 && m < 20 ? c : k === 1 ? a : k > 1 && k < 5 ? b : c;
    },
    Z = state.L.X.length,
    dr = state.L.dr.length;
  return [
    ['Гардероб в нишу', `${fm(W)} x ${fm(H)} мм, стеновая панель и подвесная тумба`],
    [`${Z} ${pl(Z, 'деталь', 'детали', 'деталей')}`, 'Каждая ложится на свое место в раскрое'],
    [
      'Раскрой',
      `${state.L.bs.length} ${pl(state.L.bs.length, 'лист', 'листа', 'листов')}, пропил ${WC.KERF} мм. Порядок резов для форматного станка`,
      nc,
      `${pl(nc, 'рез', 'реза', 'резов')} из ${state.L.nCut}`,
    ],
    ['Кромка', 'Торцы закрываются лентой ABS 0,4, 0,8 и 2 мм', Math.round(mm / 1000), 'м кромки'],
    [
      'Отверстия',
      t < FLIP
        ? `Лицо и торцы: конфирматы, эксцентрики, шканты${K.b.p.doors ? ', петли' : ''}`
        : `Оборот: ${dr ? 'направляющие, ' : ''}эксцентрики, крепление фасадов`,
      nh,
      `${pl(nh, 'отверстие', 'отверстия', 'отверстий')} из ${state.L.holes.length}`,
    ],
    ['На сборку', 'Кромка и отверстия готовы'],
    ['Сборка', K.STEPS[step].t, land, `${pl(land, 'деталь', 'детали', 'деталей')} из ${Z}`],
    ['На своем месте', `Ниша ${fm(W)} мм закрыта от стены до стены`],
    ['Внутри', `${dr ? `${dr} ${pl(dr, 'ящик', 'ящика', 'ящиков')}, полки` : 'Полки'}, антресоль и штанга`],
    [
      'Готово',
      `${state.L.bs.length} ${pl(state.L.bs.length, 'лист', 'листа', 'листов')}, ${state.L.nCut} ${pl(state.L.nCut, 'рез', 'реза', 'резов')}, ${state.L.holes.length} ${pl(state.L.holes.length, 'отверстие', 'отверстия', 'отверстий')}, ${Z} ${pl(Z, 'деталь', 'детали', 'деталей')}`,
    ],
  ][sc];
}
