/* Что искать в прайсе для позиции сметы */
import { T } from '../calc/constants.js';
import { code } from './text.js';
import { isPlate, traits } from './traits.js';

/* Работа: вид, материал, толщина, cup - присадка под чашку петли */
const JOBS = {
  'job-cut': { kind: 'cut', base: 'dsp', thick: T },
  'job-cut-H': { kind: 'cut', base: 'hdf', thick: null },
  'job-edge': { kind: 'band', base: null, thick: T },
  'job-hole': { kind: 'bore', base: null, thick: null, cup: false },
  'job-hole-cup': { kind: 'bore', base: null, thick: null, cup: true },
};
/* Виды, где чужой размер или код означает другой товар */
const FASTENER = ['conf', 'dowel', 'screw', 'euro', 'anchor'];

/* x: { id, name, size, unit, art, alt, old }. size - строка с листом "2800 x 2070 мм", alt - название аналога,
   old - цена сметы сейчас или 0 */
export function want(x) {
  const known = x.id.startsWith('edge-') ? 'edge' : null,
    t = traits(x.name, x.size, known),
    job = JOBS[x.id];
  if (job) Object.assign(t, job);
  /* длинный код есть только у одного товара и может стоять в колонке артикула */
  const long = isPlate(t.kind) ? [] : [...t.codes].filter(c => c.length > 6);
  return {
    ...x,
    t,
    job: !!job,
    fast: FASTENER.includes(t.kind),
    arts: x.art ? [code(x.art)] : [],
    long,
    alt: x.alt ? analog(x, t) : null,
  };
}

/* Аналог наследует размеры позиции, если в его названии их нет */
function analog(x, t) {
  const a = traits(x.alt, '', t.kind);
  for (const f of ['thick', 'width', 'sheet', 'dims']) a[f] ??= t[f] ?? null;
  return { ...x, t: a, job: false, fast: FASTENER.includes(t.kind), arts: [], long: [], alt: null, analog: x.alt };
}
