/* Цены Kronas по умолчанию, грн. Дата - день поиска, дата самих страниц неизвестна */
export const SEEN = '25.12.2026';

const K = 'https://kronas.com.ua/',
  LDSP = 'ua/plitnye-materialy-i-uslugi-77/ldsp-78/',
  EDGE = 'kromochnye-materialy-1052/kromka-pvcabs-129/maag-1389/',
  FIX = 'ua/furnitura-270/krepyozhnaya-furnitura-365/',
  SCREW = 'furnitura-270/krepyozhnaya-furnitura-365/metizy-426/samorezy-427/',
  RAIL = 'ua/furnitura-270/mehanizmy-vydvizheniya-325/',
  JOB = 'ua/uslugi/';

/* p - цена, url - страница, as - чем позиция Kronas отличается от проекта, also - другие цены в поиске,
   art - артикул Kronas */
const at = (p, url, note, also, art) => ({
  p,
  url: K + url,
  as: [note, art && `артикул ${art}`].filter(Boolean).join(', '),
  also,
  art,
});

/* Ключ - id строки закупки или начало названия фурнитуры */
const PRICE = {
  'mat-F': at(1919, LDSP + 'kronospan/ldsp-kronospan-1301-pe-vanil-2800x2070x18', 'распродажа', '', '137867'),
  'mat-B': at(
    2136,
    LDSP + 'ldsp-swisspan-by-sorbes-79/odnotonnye-1290/ldsp-swisspan-antratsit-pe-2750x1830x18',
    '',
    '1938 и 2260',
    '107073',
  ),
  'mat-D': at(
    3861,
    LDSP + 'kronospan/ldsp-kronospan-k537-rw-dub-barokko-ristretto-2800x2070x18',
    '',
    '2433, у Viyar 4295,28',
    '137944',
  ),
  'mat-H': at(
    1175,
    'ua/plitnye-materialy-i-uslugi-77/hdf-99/hdf-kronospan-1511/odnotonnye-1378/hdf-kronospan-0164-antratsit-2800x2070x3',
    'Kronospan 0164 Антрацит',
    '1216,13 и 1314,72',
    '111710',
  ),
  'edge-A2': at(23.68, 'ua/' + EDGE + 'odnotonnye-1391/244-antratsit-30739', 'аналог MAAG 244 антрацит 22x2, PVC'),
  'edge-A0': at(
    8.67,
    'ua/' + EDGE + 'odnotonnye-1391/244-antratsit-30739',
    'аналог MAAG 244 антрацит 22x0,6: толще на 0,2 мм, пильный размер изменится',
  ),
  'edge-K2': at(
    18.14,
    EDGE + 'odnotonnye-1391/202b-chernaja-korka-maag-22h20',
    'аналог MAAG 202-B черная корка 22x2, PVC',
  ),
  'edge-D2': at(
    27.39,
    EDGE + 'drevesnye-dekory-1390/kromka-pvc-22h20-d418-dub-barokko-ristretto-ks-k537-maag-new',
    'аналог MAAG D4/18 в тон K537, 22x2, PVC',
  ),
  'edge-D0': at(
    12.06,
    EDGE + 'drevesnye-dekory-1390/kromka-pvc-22h08-d418-dub-barokko-ristretto-ks-k537-maag-new',
    'аналог MAAG D4/18 в тон K537, 22x0,8, PVC',
  ),
  'Конфирмат 7x50': at(
    0.85,
    FIX +
      'styazhki-392/styazhka-konfirmat-s-potajnoj-golovkoj-shestigrannik-zaglushki-393/konfermat-6-ti-grannik-70h50-7453',
    'GIFF',
  ),
  'Эксцентриковая стяжка': at(
    4.14,
    FIX + 'styazhki-392/stjazhki-ekstsentrikovye',
    'GIFF: эксцентрик для плиты 18 мм 2,70 и болт 1,44, длину штока 34 мм проверьте',
  ),
  'Шкант 8x30': at(0.56, 'furnitura-270/krepyozhnaya-furnitura-365/styazhki-392/shkanty-471/shkant-8h30-7618', 'GIFF'),
  'Саморез 4x30': at(0.55, SCREW + 'samorez-giff-40h30', 'GIFF'),
  'Саморез 3,5x15': at(0.36, SCREW + 'samorez-35h16-1up-1000-7721', 'аналог GIFF 3,5x16'),
  'Саморез 3,5x17': at(0.36, SCREW + 'samorez-35h16-1up-1000-7721', 'аналог GIFF 3,5x16'),
  'Евровинт 6x14': at(0.41, FIX + 'metizy-426/evrovinty-475/shurup-63h13-euro-potaj-7777', 'аналог GIFF 6,3x13'),
  'job-cut': at(20.36, JOB + 'raspilovka', 'порезка ДСП, МДФ, OSB'),
  'job-cut-H': at(12.18, JOB + 'raspilovka', 'порезка ДВП'),
  'job-edge': at(47.06, JOB + 'kromkovanie', 'прямая, белый клей EVA. ПУР-клей: от этой же цены'),
  'job-hole': at(4.42, JOB + 'prisadka', 'за отверстие', '6,20'),
  'job-hole-cup': at(10.73, JOB + 'prisadka', 'присадка под петлю', '17,29, у Viyar от 18,90'),
};

export const priceOf = (id, name) => PRICE[id] || PRICE[Object.keys(PRICE).find(k => name.startsWith(k))];

/* Прайс для справки: в смету не входит. [раздел, позиция, цена, единица, страница, пояснение] */
const row = (group, name, p, unit, url, note = '') => ({ group, name, p, unit, url: K + url, note });
const EGGER = LDSP + 'ldsp-egger-87/odnotonnye-1279/w908-st2-belyj-bazovyj',
  BALL = RAIL + 'napravlyayushhie-sharikovye-534',
  MILL = JOB + 'frezerovka';

export const MORE = [
  row(
    'Плиты на замену',
    'ЛДСП Egger W908 ST2 Белый базовый 2800x2070x18',
    2420,
    'лист',
    EGGER,
    'распродажа, без скидки 3066,75',
  ),
  row('Плиты на замену', 'То же, влагостойкая', 3188.78, 'лист', EGGER + '---vlagostojkaja'),
  row(
    'Направляющие на замену',
    'GIFF PRIME 350 мм, Н=45, с доводчиком',
    248.24,
    'шт. или пара',
    BALL,
    'точки крепления другие, карту отверстий придется пересчитать',
  ),
  row('Направляющие на замену', 'GIFF 350 мм, Н=45, без доводчика', 111.99, 'шт. или пара', BALL),
  row(
    'Направляющие на замену',
    'GIFF 350 мм, Н=35, без доводчика',
    74.56,
    'шт. или пара',
    BALL + '/napravljajuschaja-polnogo-vydvizhenija-giff-l350-n35-mm',
  ),
  row(
    'Направляющие на замену',
    'GIFF 250 мм, Н=35, без доводчика',
    52.08,
    'шт. или пара',
    BALL + '/napravljajuschaja-polnogo-vydvizhenija-giff-l350-n35-mm',
  ),
  row('Крепеж', 'Уголок GIFF 20x20x15', 2.26, 'шт.', FIX + 'styazhki-392'),
  row('Крепеж', 'Уголок двойной GIFF 19x19', 3.98, 'шт.', FIX + 'styazhki-392'),
  row('Работы', 'Порезка плит 22-50 мм', 35.84, 'м', JOB + 'raspilovka/porezka-dsp-mdf-osb-22-50-mm'),
  row('Работы', 'Порезка столешниц', 68.38, 'м', JOB + 'raspilovka'),
  row('Работы', 'Кромкование плит 25-50 мм', 70.33, 'м', JOB + 'kromkovanie'),
  row('Работы', 'Кромкование криволинейное, материал заказчика', 132.63, 'м', JOB + 'uslugi-na-davalcheskom-syre'),
  row('Работы', 'Паз под ДВП', 57.25, 'м', MILL),
  row('Работы', 'Сложный паз или четверть', 68.26, 'м', MILL),
  row('Работы', 'Срез торца под 45 градусов', 53.13, 'м', JOB + 'dopolnitelnye-uslugi'),
];
