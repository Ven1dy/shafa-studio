/* Плиты на замену: однотонные декоры, цены Kronas из прайса, дата - SEEN в prices.js */
import { MORE } from './prices-more.js';

const K = 'https://kronas.com.ua/',
  PLATE = 'plitnye-materialy-i-uslugi-77/ldsp-78/',
  KRONO = K + PLATE + 'kronospan/ldsp-kronospan-',
  SWISS = K + PLATE + 'ldsp-swisspan-by-sorbes-79/',
  SWISS_UA = K + 'ua/' + PLATE + 'ldsp-swisspan-by-sorbes-79/',
  EGGER = K + PLATE + 'ldsp-egger-87/',
  BIG = { L: 2800, W: 2070 },
  SMALL = { L: 2750, W: 1830 };

/* Примечание к цене плиты, которой нет в прайсе: цена найдена в поиске, дата прайса к ней не относится */
export const NO = 'нет в прайсе, цена из поиска';
const w908 = MORE.find(x => x.name.includes('Egger W908 ST2'));

/* id, название, короткое название, лист, артикул, цена за лист в грн, страница, приближенный цвет, пояснения.
   id входит в ссылки и ключи Store: только латиница и цифры, не менять. also - другие цены той же позиции.
   NO - плиты нет в прайсе, осталась цена, найденная в поиске */
export const SOLID = [
  ['w908', 'Egger W908 ST2 Белый базовый', 'W908 Белый', BIG, '01406', w908.p, w908.url, '#f1f0ea'],
  [
    '0110',
    'Kronospan 0110 PE Белый',
    '0110 Белый',
    BIG,
    '137843',
    3477,
    KRONO + '0110-pe-belyj-2800x2070x18',
    '#f5f6f4',
  ],
  [
    'swbel',
    'SwissPan Белый SE',
    'SwissPan Белый',
    SMALL,
    '',
    1418,
    SWISS_UA + 'odnotonnye-1290/belaya-fonovaya-100-594',
    '#f3f2ee',
    { note: NO, also: '1880 и 2117' },
  ],
  [
    '0112',
    'Kronospan 0112 PE Серый камень',
    '0112 Серый',
    BIG,
    '111466',
    3572,
    KRONO + '0112-pe-seryj-kamen-2800x2070x18',
    '#c9cac8',
  ],
  [
    'swser',
    'SwissPan Серый PE',
    'SwissPan Серый',
    SMALL,
    '00447',
    2136,
    SWISS + 'odnotonnye-1290/svetlo-seraya-555',
    '#b7b9b9',
    { note: NO, also: '1938' },
  ],
  [
    '5981',
    'Kronospan 5981 PD Кашемир',
    '5981 Кашемир',
    BIG,
    '139057',
    3557,
    K + PLATE + 'kronospan/ldsp-2800x2070x18-5981-pd-kashemir-kronospan-ua3',
    '#cfc3b4',
  ],
  [
    'swkash',
    'SwissPan Кашемир BS',
    'SwissPan Кашемир',
    SMALL,
    '133262',
    1965,
    SWISS_UA + 'odnotonnye-1290/ldsp-swisspan-kashemir-bs-2750x1830x18',
    '#d5c9b9',
    { note: NO, also: '2050' },
  ],
  [
    'u702',
    'Egger U702 ST9 Кашемир серый',
    'U702 Кашемир',
    BIG,
    '50527',
    4540.8,
    EGGER + 'odnotonnye-1279/u702-st9-kashemir-seryj',
    '#c5bbae',
  ],
  [
    '0164',
    'Kronospan 0164 PE Антрацит',
    '0164 Антрацит',
    BIG,
    '73333',
    3557,
    KRONO + '0164-pe-antratsit-2800x2070x18',
    '#4b4e51',
  ],
  [
    '0190',
    'Kronospan 0190 PE Черный',
    '0190 Черный',
    BIG,
    '136948',
    3557,
    KRONO + '0190-pe-chernyj-2800x2070x18',
    '#1f1f20',
  ],
];
