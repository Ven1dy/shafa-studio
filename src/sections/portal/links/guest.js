/* Чужой вариант: из ссылки или из списка сравнения */
import { WC } from '../../../core/calc/index.js';
import { $ } from '../../../base/lib/dom.js';
import { f1 } from '../../../base/lib/format.js';
import { mixText, saveMix } from '../mix.js';
import { DEF, packS, alike, own, PF, inside, fromStore } from '../sizes.js';
import { packM, unpackM } from '../tabs/decor-list.js';
import { state } from '../state.js';
import { Store } from '../../../base/store/index.js';
import { Verify } from '../../../core/verify/index.js';

/* ---------- ссылка на проект и карточка детали ---------- */
// guest: размеры из чужой ссылки или сохраненного варианта. Свои сохраненные размеры при этом не меняются, пока пользователь не нажмет "Сохранить у себя"
export const about = p => {
  const t = [
    p.niche !== DEF.niche ? `ниша ${f1(p.niche)} мм` : '',
    p.H !== DEF.H ? `верх фальшпанели ${f1(p.H)} мм` : '',
    p.P !== DEF.P ? `левая панель ${f1(p.P)} мм` : '',
    packS(p.S) !== packS(DEF.S) ? 'полки переставлены' : '',
    mixText(p),
    ...Object.entries(unpackM(p.M)).map(([k, d]) => `${d.short} (${WC.MAT[k].use})`),
  ].filter(Boolean);
  return t.length ? t.join(', ') : 'исходные размеры';
};

export function banner() {
  $('guest').classList.remove('bad');
  if (state.guest && alike(state.guest, own())) {
    state.guest = null;
    tab(null);
  }
  $('guest').hidden = !state.guest;
  if (state.guest)
    $('guest').firstChild.textContent = `Открыт другой вариант: ${about(state.guest)}. Ваш проект: ${about(own())}.`;
}

export function tab(v) {
  try {
    if (v) sessionStorage.setItem('garderob-guest', JSON.stringify(v));
    else sessionStorage.removeItem('garderob-guest');
  } catch (e) {}
}

export const good = p =>
  p &&
  Object.keys(PF).every(i => typeof p[PF[i]] === 'number' && inside(i, p[PF[i]])) &&
  Array.isArray(p.S) &&
  p.S.length === 2 &&
  p.S.every(l => WC.SHELF.valid(l)) &&
  !Verify.mixWhy(Object.assign({}, WC.MIX, p)) &&
  packM(unpackM(p.M)) === (p.M || '');

export function keep() {
  if (!state.guest) return;
  const g = state.guest;
  state.guest = null;
  tab(null);
  for (const i in PF) Store.set('dim-' + PF[i], g[PF[i]] === DEF[PF[i]] ? null : g[PF[i]]);
  Store.set('decors', g.M || null);
  Store.set('shelves', packS(g.S) === packS(DEF.S) ? null : packS(g.S));
  saveMix(g);
  banner();
}

export function initGuest() {
  $('gKeep').onclick = () => {
    keep();
    fromStore(); // проект стал своим: в раскрое учитываются свои обрезки
  };
  $('gBack').onclick = () => {
    state.guest = null;
    tab(null);
    fromStore();
  };
}
