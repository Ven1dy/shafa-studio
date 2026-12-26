/* Кромка в тон плит каталога: цены Kronas из прайса, грн за метр, дата - SEEN в prices.js */

const K = 'https://kronas.com.ua/',
  MAAG = K + 'kromochnye-materialy-1052/kromka-pvcabs-129/maag-1389/',
  PLAIN = MAAG + 'odnotonnye-1391/',
  WOOD = MAAG + 'drevesnye-dekory-1390/',
  REHAU = K + 'kromochnye-materialy-1052/kromka-pvcabs-129/rehau-995/rehau-skladskaja-kollektsija-1768/';

/* t - толщина, мм; art - артикул Kronas */
const e = (t, p, art, name, url) => ({ t, p, art, name, url });

const WHITE = {
  thick: e(2, 24.67, '26233', 'MAAG 201-G белая 22x2, PVC', PLAIN + '201g-belaja-gladkaja-maag-22h20'),
  thin: e(0.6, 9.03, '26112', 'MAAG 201-G белая 22x0,6, PVC', PLAIN + '201g-belaya-gladkaya-maag-19714'),
};

/* Ключ - id плиты. thick - кромка 2 мм, thin - тонкая. Нет записи - цена кромки в тон не найдена */
export const EDGES = {
  w908: WHITE,
  '0110': WHITE,
  '0112': {
    thick: e(2, 24.67, '26207', 'MAAG 203 светло-серая 22x2, PVC', PLAIN + '203-svetlo-seraja-maag-22h20'),
    thin: e(0.6, 9.03, '26087', 'MAAG 203 светло-серая 22x0,6, PVC', PLAIN + '203-svetlo-seraya-maag-19720'),
  },
  5981: {
    thick: e(2, 24.67, '97081', 'MAAG 260 кашемир 22x2, PVC', PLAIN + 'maag-pvh-22h20-260-kashemir'),
    thin: e(0.6, 9.03, '97053', 'MAAG 260 кашемир 22x0,6, PVC', PLAIN + 'maag-pvh-22h06-260-kashemir'),
  },
  u702: {
    thick: e(2, 48.54, '84977', 'Rehau 79098 кашемир серый 23x2, ABS', REHAU + '79098-kashemir-seryj-u702-rehau-23h20'),
    thin: e(
      0.4,
      16.61,
      '84976',
      'Rehau 79098 кашемир серый 22x0,4, ABS',
      REHAU + '79098-kashemir-seryj-u702-rehau-22h04',
    ),
  },
  '0190': {
    thick: e(2, 24.67, '26206', 'MAAG 202-B черная корка 22x2, PVC', PLAIN + '202b-chernaja-korka-maag-22h20'),
  },
  k003: {
    thick: e(
      2,
      27.39,
      '111565',
      'MAAG D4/34 дуб золотой 22x2, PVC',
      WOOD + 'kromka-pvh-22h20-d434-dub-zolotoj-craft-ks-k003-maag-struktura',
    ),
    thin: e(
      0.6,
      9.94,
      '111563',
      'MAAG D4/34 дуб золотой 22x0,6, PVC',
      WOOD + 'kromka-pvh-22h06-d434-dub-zolotoj-craft-ks-k003-maag-struktura',
    ),
  },
  k004: {
    thick: e(
      2,
      27.39,
      '77218',
      'MAAG D4/30 дуб табачный 22x2, PVC',
      WOOD + 'kromka-pvh-22h20-d430-dub-tabachnyj-craft-maag',
    ),
  },
  /* Плиты исходного проекта: цены те же, что в prices.js */
  swant: { like: { thick: 'edge-A2', thin: 'edge-A0' } },
  k537: { like: { thick: 'edge-D2', thin: 'edge-D0' } },
};
