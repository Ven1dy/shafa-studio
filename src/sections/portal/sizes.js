/* Размеры ниши: поля, хранение, полки */
import { WC } from '../../core/calc/index.js';
import { $ } from '../../base/lib/dom.js';
import { board } from './accept/board.js';
import { syncFact } from './accept/card.js';
import { money } from './tabs/buy.js';
import { calc } from './calc.js';
import { cons } from './tabs/cons.js';
import { drawSheet } from './tabs/cut.js';
import { packM, unpackM } from './tabs/decor-list.js';
import { steps } from './tabs/film.js';
import { fittings } from './fittings/view.js';
import { keep, banner } from './links/guest.js';
import { drawParts } from './tabs/holes.js';
import { mixOf, packMix, readMix, saveMix } from './mix.js';
import { press, kV, progress } from './marks.js';
import { go } from './links/route.js';
import { recut } from './keep.js';
import { state } from './state.js';
import { showSurvey } from './survey/dialog.js';
import { Scene } from '../../three/scene/index.js';
import { Store } from '../../base/store/index.js';
import { Verify } from '../../core/verify/index.js';

export let DEF;
export const PF = { pW: 'niche', pH: 'H', pP: 'P' };
let pt = 0;

// полки хранятся строкой "1228,1446|1228,1446": слева и справа
export const packS = S => S.map(l => l.join()).join('|');

const readS = () => {
  const t = Store.get('shelves'),
    S = typeof t === 'string' ? t.split('|').map(l => l.split(',').map(Number)) : [];
  return S.length === 2 && S.every(l => WC.SHELF.valid(l)) ? S : [WC.SH0, WC.SH0];
};

// размеры из хранилища: проверяются теми же границами, что и поля
export const inside = (i, v) => v >= +$(i).min && v <= +$(i).max;

export const alike = (a, z) =>
  Object.values(PF).every(k => a[k] === z[k]) &&
  packS(a.S) === packS(z.S) &&
  packMix(a) === packMix(z) &&
  (a.M || '') === (z.M || '');

export function own() {
  const p = {};
  for (const i in PF) {
    const v = Store.num('dim-' + PF[i], DEF[PF[i]]);
    p[PF[i]] = inside(i, v) ? v : DEF[PF[i]];
  }
  p.S = readS();
  p.M = packM(unpackM(Store.get('decors')));
  return Object.assign(p, readMix(p.niche));
}

export function fromStore() {
  const p = state.guest ? Object.assign({}, state.guest) : own();
  banner(); // вариант, совпавший со своим проектом, перестает быть чужим, и recut учитывает свои обрезки
  const diff = !alike(p, state.b.p) || recut();
  if (diff && !Object.keys(PF).some(i => document.activeElement === $(i))) {
    for (const i in PF) $(i).value = p[PF[i]];
    calc(p);
  }
}

export const tagsIn = () => {
  const t = $('bTags'),
    v = Store.has('view-tags');
  if (t.checked !== v) {
    t.checked = v;
    t.dispatchEvent(new Event('change'));
  }
};

// размеры из полей: вне границ или с недопустимым составом выводится причина, иначе пересчет и запись
function applyFields() {
  const p = {};
  let bad = '';
  for (const j in PF) {
    const e = $(j),
      v = +e.value;
    if (!v || v < +e.min || v > +e.max)
      bad = `${e.parentNode.firstChild.textContent.split(',')[0]}: от ${e.min} до ${e.max} мм`;
    p[PF[j]] = v;
  }
  bad = bad || Verify.mixWhy(Object.assign(mixOf(state.b.p), p));
  $('perr').textContent = bad;
  if (!bad) {
    keep();
    calc(p);
    for (const j in PF) Store.set('dim-' + PF[j], state.b.p[PF[j]] === WC.build({}).p[PF[j]] ? null : state.b.p[PF[j]]);
    if (state.b.errs.length)
      $('perr').textContent = 'Для этих размеров отверстия не проходят проверку: ' + state.b.errs[0];
  }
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

function storeChanged(why) {
  if (why === 'remote') {
    fromStore();
    tagsIn();
  }
  if (why !== 'mode') {
    drawSheet();
    drawParts();
    press('kDr', kV(state.b.variants[state.curV]), 'Отметить: просверлено', 'Просверлено');
    steps();
    money();
    cons();
    board();
    syncFact();
    showSurvey();
    fittings();
  }
  progress();
}

export function initSizes() {
  DEF = WC.build({}).p;
  for (const i in PF)
    $(i).addEventListener('input', () => {
      clearTimeout(pt);
      pt = setTimeout(applyFields, 400);
    });
  Scene.shelves(S => {
    keep();
    Store.set('shelves', packS(S) === packS([WC.SH0, WC.SH0]) ? null : packS(S));
    calc(Object.assign({}, state.b.p, { S }));
  });
  $('pShelf').onclick = () => {
    go('model');
    if (!Scene.is('shelf')) $('tools').querySelector('[data-t=shelf]').click();
  };
  $('pBack').onclick = resetFields;
  $('bTags').onchange = e => Store.set('view-tags', e.target.checked);
  Store.on(storeChanged);
}
