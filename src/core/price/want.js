/* Что искать в прайсе для позиции сметы */
import { T } from '../calc/constants.js';
import { code } from './text.js';
import { isPlate, traits } from './traits.js';

const JOBS = { 'job-cut': ['cut', 'dsp', T], 'job-cut-H': ['cut', 'hdf', null], 'job-edge': ['band', null, T] };
/* Виды, где чужой размер или код означает другой товар */
const FASTENER = ['conf', 'dowel', 'screw', 'euro', 'anchor'];

/* x: { id, name, size, unit, art, alt, old }. size - строка с листом "2800 x 2070 мм", alt - название аналога,
   old - цена сметы сейчас или 0 */
export function want(x) {
  const known = x.id.startsWith('edge-') ? 'edge' : null,
    t = traits(x.name, x.size, known),
    [job, base, thick] = JOBS[x.id] || (x.id === 'job-hole' ? ['bore', null, null] : []);
  if (job) Object.assign(t, { kind: job, base, thick });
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
