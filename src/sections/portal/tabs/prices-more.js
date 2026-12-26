/* Прайс Kronas для справки под сметой: замены, крепеж и работы, которых нет в смете */
import { PAGES } from './prices.js';

const { K, LDSP, FIX, RAIL, JOB } = PAGES;

/* [раздел, позиция, цена, единица, страница, пояснение] */
const row = (group, name, p, unit, url, note = '') => ({ group, name, p, unit, url: K + url, note });
const EGGER = LDSP + 'ldsp-egger-87/odnotonnye-1279/w908-st2-belyj-bazovyj',
  BALL = RAIL + 'napravlyayushhie-sharikovye-534',
  MILL = JOB + 'frezerovka';

export const MORE = [
  row('Плиты на замену', 'ЛДСП Egger W908 ST2 Белый базовый 2800x2070x18', 2509.54, 'лист', EGGER),
  row('Плиты на замену', 'То же, влагостойкая', 3188.78, 'лист', EGGER + '---vlagostojkaja'),
  row(
    'Направляющие на замену',
    'GIFF PRIME 350 мм, Н=45, с доводчиком',
    254.4,
    'компл.',
    BALL,
    'точки крепления другие, карту отверстий придется пересчитать',
  ),
  row('Направляющие на замену', 'GIFF 350 мм, Н=45, без доводчика', 118.25, 'компл.', BALL),
  row(
    'Направляющие на замену',
    'GIFF 350 мм, Н=35, без доводчика',
    77.66,
    'компл.',
    BALL + '/napravljajuschaja-polnogo-vydvizhenija-giff-l350-n35-mm',
  ),
  row(
    'Направляющие на замену',
    'GIFF 250 мм, Н=35, без доводчика',
    54.25,
    'компл.',
    BALL + '/napravljajuschaja-polnogo-vydvizhenija-giff-l350-n35-mm',
  ),
  row('Крепеж', 'Уголок GIFF 20x20x15', 2.7, 'шт.', FIX + 'styazhki-392'),
  row('Крепеж', 'Уголок двойной GIFF 19x19', 4.75, 'шт.', FIX + 'styazhki-392'),
  row('Работы', 'Порезка плит 22-50 мм', 35.84, 'м', JOB + 'raspilovka/porezka-dsp-mdf-osb-22-50-mm'),
  row('Работы', 'Порезка столешниц', 68.38, 'м', JOB + 'raspilovka'),
  row('Работы', 'Кромкование плит 25-50 мм', 70.33, 'м', JOB + 'kromkovanie'),
  row('Работы', 'Кромкование криволинейное, материал заказчика', 132.63, 'м', JOB + 'uslugi-na-davalcheskom-syre'),
  row('Работы', 'Паз под ДВП', 57.25, 'м', MILL),
  row('Работы', 'Сложный паз или четверть', 68.26, 'м', MILL, 'нет в прайсе, цена из поиска'),
  row('Работы', 'Срез торца под 45 градусов', 53.13, 'м', JOB + 'dopolnitelnye-uslugi'),
];
