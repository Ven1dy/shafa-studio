/* Сравнение позиции сметы со строкой прайса: расхождения, оценка, цена в единице сметы */
import { norm, sameCode } from './text.js';
import { isPlate } from './traits.js';
import { convert } from './unit.js';

const num = v => String(v).replace('.', ',');
const same = (a, b, d = 0.051) => Math.abs(a - b) <= d;

/* no - другой товар, ask - нужно проверить, add - прибавить к оценке */
function tools(r) {
  return {
    no: s => r.no.push(s),
    ask: s => r.ask.push(s),
    add: n => (r.score += n),
  };
}

function plate(w, t, art, { no, ask, add }) {
  if (!t.thick) ask('толщина в прайсе не указана');
  else if (!same(t.thick, w.t.thick)) no(`толщина ${num(t.thick)} мм вместо ${num(w.t.thick)}`);
  else add(1);
  const [a, b] = [t.sheet, w.t.sheet];
  if (!a) ask('размер листа в прайсе не указан');
  else if (!same(a[0], b[0], 10) || !same(a[1], b[1], 10)) ask(`лист ${a.join(' x ')} мм вместо ${b.join(' x ')}`);
  else add(1);
  if (w.t.surface && t.surface && w.t.surface !== t.surface)
    ask(`поверхность ${t.surface.toUpperCase()} вместо ${w.t.surface.toUpperCase()}`);
  if (t.wet && !w.t.wet) ask('влагостойкая плита');
  decor(w, t, art, { no, ask, add });
}

function edge(w, t, art, { no, ask, add }) {
  if (!t.thick) ask('сечение в прайсе не указано');
  else if (!same(t.thick, w.t.thick)) no(`толщина ${num(t.thick)} мм вместо ${num(w.t.thick)}`);
  else if (!same(t.width, w.t.width, 1)) no(`ширина ${num(t.width)} мм вместо ${num(w.t.width)}`);
  else if (!same(t.width, w.t.width)) ask(`ширина ${num(t.width)} мм вместо ${num(w.t.width)}`);
  else add(1);
  if (w.t.plastic && t.plastic && w.t.plastic !== t.plastic) ask(`материал ${t.plastic} вместо ${w.t.plastic}`);
  decor(w, t, art, { no, ask, add });
}

const overlap = (a, b) => [...a].filter(x => b.has(x)).length / (a.size || 1);

/* Декор: код из названия, а без кода - слова цвета */
function decor(w, t, art, { no, ask, add }) {
  const list = [...w.t.codes],
    part = overlap(w.t.words, t.words);
  add(2 * part);
  if (list.some(c => sameCode(c, t.parts))) add(5);
  else if (art) {
    if (list.length && t.codes.size) ask('код декора в названии другой');
    else if (!part) ask('цвет в названии другой или не указан');
  } else if (list.length) no(`нет кода ${list.join(', ').toUpperCase()}`);
  else if (part < 1) no('цвет другой или не указан');
}

function hardware(w, t, art, { no, ask, add }) {
  const { dims, len, codes, words, mm } = w.t,
    part = overlap(words, t.words);
  add(2 * part);
  if (w.long.length && !art) {
    const miss = `нет кода ${w.long.join(', ').toUpperCase()}`;
    if ([...codes].some(c => sameCode(c, t.parts))) ask(miss);
    else no(miss);
  }
  if (w.fast && dims) {
    if (!t.dims) ask('размер в прайсе не указан');
    else if (dims.slice(0, 2).some((v, i) => !same(v, t.dims[i])))
      no(`размер ${t.dims.map(num).join('x')} вместо ${dims.map(num).join('x')}`);
    else add(3);
  } else if (!w.long.length && !w.job) {
    if (codes.size && [...codes].some(c => sameCode(c, t.parts))) add(3);
    else if (words.size && !part) no('в названии нет общих слов');
    if (mm.length && t.mm.length && !mm.some(v => t.mm.includes(v)))
      no(`размер ${num(t.mm[0])} мм вместо ${num(mm[0])}`);
  }
  if (['slide', 'handle'].includes(w.t.kind) && len && t.len && len !== t.len) no(`длина ${t.len} мм вместо ${len}`);
}

function job(w, t, { no, ask, add }) {
  const { base, thick, cup } = w.t;
  add(2 * overlap(w.t.words, t.words));
  if (base && t.base && base !== t.base) no('работа с другим материалом');
  else if (base && t.base) add(2);
  else if (base) ask('материал не указан');
  if (cup !== undefined && cup !== /петл|завис/.test(t.text)) no(cup ? 'присадка не под петлю' : 'присадка под петлю');
  if (thick && t.range && (thick < t.range[0] || thick > t.range[1])) no(`для толщины ${t.range.join('-')} мм`);
  if (/криволин|компакт|compact|столешниц|стилниц|давалч|замовник|заказчик/.test(t.text)) ask('особые условия работы');
}

/* Общая часть: вид, производитель, единица, отличие от прежней цены */
function common(w, item, r, { no, ask, add }) {
  const { t } = item;
  if (w.t.kind && t.kind && w.t.kind !== t.kind) no('другой вид товара');
  else if (!t.kind) ask('вид товара не указан');
  else add(1);
  if (w.t.brand && t.brand && w.t.brand !== t.brand) no('другой производитель');
  else if (w.t.brand && t.brand) add(2);
  else if (w.t.brand && isPlate(w.t.kind)) ask('производитель не указан');
  if (t.flaw) ask('уценка или остаток');
  if (t.kit && !w.t.kit) ask('в прайсе комплект');
  const [p, note] = convert(item, w.unit, w.t.sheet);
  r.p = p;
  if (note) ask(note);
  else if (t.pack > 1 && item.unit !== 'упак') ask(`в названии упаковка ${t.pack} шт.: проверьте, за что указана цена`);
  if (p && w.old && (p / w.old > 1.8 || p / w.old < 0.55)) ask('цена сильно отличается от прежней');
}

export function judge(w, item) {
  const { t, arts } = item,
    r = { item, p: null, no: [], ask: [], score: 0, by: 'название', sure: false },
    f = tools(r),
    art = w.arts.some(a => arts.includes(a)) || w.long.some(c => arts.includes(c) || sameCode(c, t.parts));
  if (art) {
    r.by = 'артикул';
    r.score += 6;
  }
  common(w, item, r, f);
  if (!t.kind || t.kind === w.t.kind || art) {
    if (w.job) job(w, { ...t, text: norm(item.name) }, f);
    else if (isPlate(w.t.kind)) plate(w, t, art, f);
    else if (w.t.kind === 'edge') edge(w, t, art, f);
    else hardware(w, t, art, f);
  }
  if (w.analog) r.ask.unshift(w.analog.replace(/^(?!аналог)/, 'аналог '));
  r.score -= r.ask.length + 8 * r.no.length;
  const named = isPlate(w.t.kind) || (w.fast && w.t.kind !== 'anchor') || (w.t.kind === 'edge' && w.t.codes.size > 0);
  r.sure =
    !r.no.length && !r.ask.length && r.p > 0 && !w.job && (art || (named && (!!w.t.brand || !isPlate(w.t.kind))));
  return r;
}
