/* Виды работ: строка сметы, объем, выполнимость своими силами, инструмент */
import { MAT, NOTCH } from '../../../core/calc/constants.js';
import { WC } from '../../../core/calc/index.js';
import { HOLE_JOBS } from './jobs-holes.js';

const thick = k => WC.EDGE[k].t;

const edge = (T, fits) => Math.ceil(T.edges.filter(e => fits(thick(e.k))).reduce((a, e) => a + e.m, 0));
const cut = (T, fits) => Math.ceil(T.cuts.filter(c => fits(c.k)).reduce((a, c) => a + c.len, 0));

/* id - ключ выбора в Store, line - id строки сметы, holes - виды отверстий или count(T) - объем,
   level - выполнимость: yes, hard, no; shop - в рекомендуемом наборе работа остается в цехе; how - пояснение, tools - ключи TOOLS */
export const JOBS = [
  {
    id: 'cut',
    line: 'job-cut',
    name: 'Распил ЛДСП',
    count: T => cut(T, k => k !== 'H'),
    level: 'no',
    shop: true,
    how: 'Форматный станок с подрезным диском режет без сколов и держит прямой угол. Погружная пила с шиной дает похожий рез, но медленнее, а на неровный рез цех может отказаться клеить кромку.',
    tools: ['saw', 'table'],
  },
  {
    id: 'cutH',
    line: 'job-cut-H',
    name: 'Распил ХДФ',
    count: T => cut(T, k => k === 'H'),
    level: 'hard',
    shop: true,
    how: `Плиту 3 мм режет лобзик или нож по линейке. Трудность: лист ${MAT.H.L} x ${MAT.H.W} мм гнется, его нужно привезти целым.`,
    tools: ['jigsaw', 'rule'],
  },
  {
    id: 'edge2',
    line: 'job-edge',
    name: 'Кромка 2 мм',
    count: T => edge(T, t => t >= 1),
    level: 'no',
    shop: true,
    how: 'Станок наносит расплав EVA или ПУР, прижимает кромку роликами и фрезерует свесы. Утюг кромку 2 мм не прогревает: сопоставимого качества своими силами не получить.',
    tools: ['edger', 'trimmer'],
  },
  {
    id: 'edge0',
    line: 'job-edge',
    name: 'Кромка 0,4-0,8 мм',
    count: T => edge(T, t => t < 1),
    level: 'hard',
    shop: true,
    how: 'Утюгом клеят только кромку с нанесенным клеем, это другой артикул. Шов заметнее, чем после станка, и хуже защищает торец от воды.',
    tools: ['iron', 'knife'],
  },
  ...HOLE_JOBS,
  {
    id: 'notch',
    line: 'job-notch',
    name: 'Вырезы под петли',
    count: T => T.notches,
    u: 'шт.',
    level: 'yes',
    how: `Вырез ${NOTCH.w} x ${NOTCH.h} мм с края боковины ящика: лобзик, пилка с обратным зубом, углы сначала засверлить. Пилят после поклейки кромки.`,
    tools: ['jigsaw', 'd8'],
  },
  {
    // отверстия, вид которых не указан ни в одной строке выше
    id: 'other',
    line: 'job-hole',
    name: 'Прочие отверстия',
    level: 'hard',
    shop: true,
    how: 'Диаметр и глубина указаны на картах отверстий.',
    tools: ['driver'],
  },
];

export const LEVEL = { yes: 'Реально', hard: 'Сложно', no: 'Не советую' };
