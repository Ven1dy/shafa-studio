/* Работы: объем по видам, строки сметы для цеха, готовые наборы. Без доступа к странице */
import { JOBS } from './jobs-kinds.js';

const GROUP = 'Работы, если заказываете в цехе';

/* Строки сметы. id служит ключом цены в Store, менять его нельзя */
const LINES = {
  'job-cut': { n: 'Распил ЛДСП', u: 'м', w: () => 'длина всех резов' },
  'job-cut-H': { n: 'Распил ХДФ', u: 'м', w: () => 'длина всех резов' },
  'job-edge': { n: 'Поклейка кромки', u: 'м', w: l => names(l) + ', по длине на деталях' },
  'job-hole': { n: 'Сверление', u: 'отв.', w: names },
  'job-hole-cup': { n: 'Присадка под петлю', u: 'шт.', w: () => 'чашка петли, саморезы считаются в сверлении' },
  'job-notch': {
    n: 'Вырезы под петли',
    u: 'шт.',
    w: () => 'цену спросите в цехе: у Kronas есть похожая услуга "Фрезерный рез до 450 мм", 57,17 грн',
  },
};

/* Строки сметы для каталога цен: { id, name, unit } */
export const JOB_ROWS = Object.entries(LINES).map(([id, x]) => ({ id, name: x.n, unit: x.u }));

function names(list) {
  return list.map(x => x.name.toLowerCase()).join(', ');
}

const jobOf = kind => (JOBS.find(j => j.holes?.includes(kind)) || JOBS.at(-1)).id;

/* Строка из Store -> набор видов работ, которые выполняет владелец */
export const parseOwn = text =>
  new Set((typeof text === 'string' ? text.split(',') : []).filter(id => JOBS.some(j => j.id === id)));

/* Отдается ли вид отверстия (ключ KIND) в цех */
export const holeInShop = (kind, own) => !own.has(jobOf(kind));

/* Работы с объемом больше нуля. T - итоги WC.totals, own - набор от parseOwn */
export const jobList = (T, own) =>
  JOBS.map(j => {
    const kinds = j.count ? [] : T.holes.filter(h => jobOf(h.k) === j.id),
      q = j.count ? j.count(T) : kinds.reduce((a, h) => a + h.qty, 0);
    return { ...j, kinds, q, u: LINES[j.line].u, own: own.has(j.id) };
  }).filter(j => j.q > 0);

/* Строки сметы только из работ, которые выполняет цех */
export const jobLines = list =>
  Object.entries(LINES)
    .map(([id, x]) => ({ id, x, l: list.filter(j => j.line === id && !j.own) }))
    .filter(({ l }) => l.length)
    .map(({ id, x, l }) => ({ id, g: GROUP, n: x.n, w: x.w(l), q: l.reduce((a, j) => a + j.q, 0), u: x.u }));

const ownBy = f => JOBS.filter(f).map(j => j.id);

export const PRESETS = [
  { id: 'all', name: 'Все в цехе', own: [] },
  { id: 'best', name: 'Рекомендуемый', own: ownBy(j => !j.shop) },
  { id: 'cuts', name: 'Только распил и кромка', own: ownBy(j => !/^(cut|edge)/.test(j.id)) },
];
