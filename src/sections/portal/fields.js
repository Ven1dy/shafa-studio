/* Поля размеров ниши: ввод, проверка, пересчет и запись */
import { WC } from '../../core/calc/index.js';
import { $ } from '../../base/lib/dom.js';
import { calc } from './calc.js';
import { keep } from './links/guest.js';
import { mixOf, saveMix } from './mix.js';
import { DEF, dimsOf, PF } from './sizes.js';
import { state } from './state.js';
import { Store } from '../../base/store/index.js';
import { Verify } from '../../core/verify/index.js';

let timer = 0; // отложенный пересчет, 0 - введенное уже записано

/* Введенные размеры p и причина bad, по которой они не подходят */
function read() {
  const p = {};
  let bad = '';
  for (const j in PF) {
    const e = $(j),
      v = +e.value;
    if (!v || v < +e.min || v > +e.max)
      bad = `${e.parentNode.firstChild.textContent.split(',')[0]}: от ${e.min} до ${e.max} мм`;
    p[PF[j]] = v;
  }
  return { p, bad: bad || Verify.mixWhy(Object.assign(mixOf(state.b.p), p)) };
}

// размеры вне границ или с недопустимым составом: выводится причина, иначе пересчет и запись
function applyFields() {
  timer = 0;
  const { p, bad } = read();
  $('perr').textContent = bad;
  if (bad) return;
  keep();
  calc(p);
  for (const [key, v] of Object.entries(dimsOf(state.b.p))) Store.set(key, v);
  if (state.b.errs.length)
    $('perr').textContent = 'Для этих размеров отверстия не проходят проверку: ' + state.b.errs[0];
}

function resetFields() {
  for (const i in PF) $(i).value = DEF[PF[i]];
  // при исходных размерах такой состав не допускается: возвращается и он
  if (Verify.mixWhy({ ...state.b.p, niche: DEF.niche })) {
    keep();
    calc({ ...WC.MIX, niche: DEF.niche });
    saveMix(state.b.p);
  }
  $('pW').dispatchEvent(new Event('input', { bubbles: true }));
}

/* Отменяет отложенный пересчет. Возвращает введенные, но не записанные размеры или null */
export function takeFields() {
  if (!timer) return null;
  clearTimeout(timer);
  timer = 0;
  const { p, bad } = read();
  return bad ? null : p;
}

export function initFields() {
  for (const i in PF)
    $(i).addEventListener('input', () => {
      clearTimeout(timer);
      timer = setTimeout(applyFields, 400);
    });
  $('pBack').onclick = resetFields;
}
