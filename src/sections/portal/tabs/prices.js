/* Цены Kronas по умолчанию, грн: прайс из price/prices.sqlite. Дата - дата прайса */
export const SEEN = '25.12.2026';

const K = 'https://kronas.com.ua/',
  LDSP = 'ua/plitnye-materialy-i-uslugi-77/ldsp-78/',
  EDGE = 'kromochnye-materialy-1052/kromka-pvcabs-129/maag-1389/',
  FIX = 'ua/furnitura-270/krepyozhnaya-furnitura-365/',
  SCREW = 'furnitura-270/krepyozhnaya-furnitura-365/metizy-426/samorezy-427/',
  RAIL = 'ua/furnitura-270/mehanizmy-vydvizheniya-325/',
  JOB = 'ua/uslugi/';

const join = (...parts) => parts.filter(Boolean).join(', ');

/* p - цена, url - страница, also - другие цены позиции, art - артикул Kronas, по нему цена обновляется из базы:
   npm run price -- code <артикул>. about - описание товара: чем позиция Kronas отличается от проекта, и артикул.
   note - примечание к цене p, к другой цене того же товара оно не относится. as - все пояснение к цене p */
const at = (p, url, what, also, art, note) => {
  const about = join(what, art && `артикул ${art}`);
  return { p, url: K + url, as: join(note, about), about, note, also, art };
};

/* Ключ - id строки закупки или начало названия фурнитуры */
const PRICE = {
  'mat-F': at(1919, LDSP + 'kronospan/ldsp-kronospan-1301-pe-vanil-2800x2070x18', '', '', '137867', 'распродажа'),
  'mat-B': at(
    1449,
    LDSP + 'ldsp-swisspan-by-sorbes-79/odnotonnye-1290/ldsp-swisspan-antratsit-pe-2750x1830x18',
    '',
    '',
    '107073',
  ),
  'mat-D': at(
    3861,
    LDSP + 'kronospan/ldsp-kronospan-k537-rw-dub-barokko-ristretto-2800x2070x18',
    '',
    'у Viyar 4295,28',
    '137944',
  ),
  'mat-H': at(
    1314.72,
    'ua/plitnye-materialy-i-uslugi-77/hdf-99/hdf-kronospan-1511/odnotonnye-1378/hdf-kronospan-0164-antratsit-2800x2070x3',
    'Kronospan 0164 Антрацит',
    '',
    '111710',
  ),
  'edge-A2': at(
    24.67,
    'ua/' + EDGE + 'odnotonnye-1391/244-antratsit-30739',
    'аналог MAAG 244 антрацит 22x2, PVC',
    '',
    '76770',
  ),
  'edge-A0': at(
    9.03,
    'ua/' + EDGE + 'odnotonnye-1391/244-antratsit-30739',
    'аналог MAAG 244 антрацит 22x0,6: толще на 0,2 мм, пильный размер изменится',
    '',
    '76758',
  ),
  'edge-K2': at(
    24.67,
    EDGE + 'odnotonnye-1391/202b-chernaja-korka-maag-22h20',
    'аналог MAAG 202-B черная корка 22x2, PVC',
    '',
    '26206',
  ),
  'edge-D2': at(
    27.39,
    EDGE + 'drevesnye-dekory-1390/kromka-pvc-22h20-d418-dub-barokko-ristretto-ks-k537-maag-new',
    'аналог MAAG D4/18 в тон K537, 22x2, PVC',
    '',
    '140707',
  ),
  'edge-D0': at(
    12.56,
    EDGE + 'drevesnye-dekory-1390/kromka-pvc-22h08-d418-dub-barokko-ristretto-ks-k537-maag-new',
    'аналог MAAG D4/18 в тон K537, 22x0,8, PVC',
    '',
    '140702',
  ),
  'Конфирмат 7x50': at(
    0.89,
    FIX +
      'styazhki-392/styazhka-konfirmat-s-potajnoj-golovkoj-shestigrannik-zaglushki-393/konfermat-6-ti-grannik-70h50-7453',
    'GIFF',
    '',
    '07733',
  ),
  'Эксцентриковая стяжка': {
    ...at(
      4.14,
      FIX + 'styazhki-392/stjazhki-ekstsentrikovye',
      'GIFF: эксцентрик для плиты 18 мм, артикул 07906, и болт 34 мм, артикул 142526',
      undefined,
      undefined,
      'эксцентрик 2,70 и болт 1,44',
    ),
    as: 'GIFF: эксцентрик для плиты 18 мм 2,70, артикул 07906, и болт 34 мм 1,44, артикул 142526',
  },
  'Шкант 8x30': at(
    0.55,
    'furnitura-270/krepyozhnaya-furnitura-365/styazhki-392/shkanty-471/shkant-8h30-7618',
    'GIFF',
    '',
    '07928',
  ),
  'Саморез 4x30': at(0.57, SCREW + 'samorez-giff-40h30', 'GIFF', '', '98825'),
  'Саморез 3,5x15': at(0.37, SCREW + 'samorez-35h16-1up-1000-7721', 'аналог GIFF 3,5x16', '', '66984'),
  'Саморез 3,5x17': at(0.37, SCREW + 'samorez-35h16-1up-1000-7721', 'аналог GIFF 3,5x16', '', '66984'),
  'Евровинт 6x14': at(
    0.43,
    FIX + 'metizy-426/evrovinty-475/shurup-63h13-euro-potaj-7777',
    'аналог GIFF 6,3x13',
    '',
    '08105',
  ),
  'Направляющие HAFELE': at(563.29, RAIL, 'HAFELE PREMIUM L=250 (422.25.258)', '', '110828'),
  'job-cut': at(20.36, JOB + 'raspilovka', 'порезка ДСП, МДФ, OSB'),
  'job-cut-H': at(12.18, JOB + 'raspilovka', 'порезка ДВП'),
  'job-edge': at(47.06, JOB + 'kromkovanie', 'прямая, ПУР-клей'),
  'job-hole': at(6.2, JOB + 'prisadka', 'за отверстие'),
  'job-hole-cup': at(17.29, JOB + 'prisadka', 'присадка под петлю', 'у Viyar от 18,90'),
};

/* Начала адресов страниц Kronas */
export const PAGES = { K, LDSP, FIX, RAIL, JOB };

export const priceOf = (id, name) => PRICE[id] || PRICE[Object.keys(PRICE).find(k => name.startsWith(k))];
