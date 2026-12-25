/* Решения и вопросы о плитах с учетом замены декора */
import { WC } from '../../../core/calc/index.js';

/* Плиты проекта с учетом замен */
export function plates() {
  const { F, B, D } = WC.MAT,
    base = {
      F: 'Kronospan 1301 PE Ваниль',
      B: 'SwissPan Антрацит PE',
      D: 'Kronospan K537 RW',
    },
    name = k => (WC.MAT[k].decor ? WC.MAT[k].name.replace(/^Л?ДСП | 18 мм$/g, '') : base[k]),
    small = [
      [F, 'фасадов'],
      [B, 'корпуса'],
      [D, 'панели и тумбы'],
    ].filter(([m]) => m.L < 2800),
    size =
      !F.decor && !B.decor && !D.decor
        ? 'У антрацита лист меньше, 2750 x 1830 мм, раскрой посчитан под него.'
        : small.length
          ? `Лист ${small.map(x => x[1]).join(', ')} меньше, ${small[0][0].L} x ${small[0][0].W} мм, раскрой посчитан под него.`
          : 'Все плиты 2800 x 2070 мм.',
    was = ['F', 'B', 'D'].filter(k => WC.MAT[k].decor).map(k => base[k]);
  return `Фасады ${name('F')}, корпус и ящики ${name('B')}, стеновая панель и тумба ${name('D')}. ${size}${was.length ? ` В исходном проекте были ${was.join(', ')}.` : ''}`;
}

/* Плиты, для которых кромка в тон не найдена */
export function edgeAsk() {
  const { F, B, D } = WC.MAT,
    l = [
      F.decor ? !F.decor.edge && F.short : '1301 Ваниль',
      B.decor ? !B.decor.edge && B.short : 'SwissPan Антрацит',
      D.decor && !D.decor.edge && D.short,
    ].filter(Boolean);
  return l.length
    ? [
        [
          'Кромка под новые декоры.',
          `Артикулы кромки для ${l.join(' и ')} я не нашел. Попросите поставщика подобрать ${F.decor || B.decor || D.decor ? 'кромку той же толщины' : 'ABS 23x2 и 22x0,4'} в тон по образцу.`,
        ],
      ]
    : [];
}

export const hdfAsk = () =>
  WC.MAT.B.decor
    ? `Корпус теперь ${WC.MAT.B.short}, а ХДФ в смете антрацитовая. Проверьте, подходит ли цвет, или спросите ХДФ 3 мм в тон корпуса.`
    : 'Белая стенка будет заметна за антрацитовыми полками. Спросите серую или черную ХДФ 3 мм.';
