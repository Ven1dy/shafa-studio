/* Вариант из чужой ссылки */
import { WC } from '../../../core/calc/index.js';
import { $ } from '../../../base/lib/dom.js';
import { f1 } from '../../../base/lib/format.js';
import { DEF, packS, alike, own, PF, inside, fromStore } from '../sizes.js';
import { state } from '../state.js';
import { Store } from '../../../base/store/index.js';

/* ---------- ссылка на проект и карточка детали ---------- */
// guest: размеры из чужой ссылки. Свои сохраненные размеры при этом не меняются, пока пользователь не нажмет "Сохранить у себя"
export const about = p => {
  const t = [
    p.niche !== DEF.niche ? `ниша ${f1(p.niche)} мм` : '',
    p.H !== DEF.H ? `верх фальшпанели ${f1(p.H)} мм` : '',
    p.P !== DEF.P ? `левая панель ${f1(p.P)} мм` : '',
    packS(p.S) !== packS(DEF.S) ? 'полки переставлены' : '',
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
    $('guest').firstChild.textContent = `Открыт вариант из ссылки: ${about(state.guest)}. Ваш проект: ${about(own())}.`;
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
  p.S.every(l => WC.SHELF.valid(l));

export function keep() {
  if (!state.guest) return;
  const g = state.guest;
  state.guest = null;
  tab(null);
  for (const i in PF) Store.set('dim-' + PF[i], g[PF[i]] === DEF[PF[i]] ? null : g[PF[i]]);
  Store.set('shelves', packS(g.S) === packS(DEF.S) ? null : packS(g.S));
  banner();
}

export function initGuest() {
  $('gKeep').onclick = keep;
  $('gBack').onclick = () => {
    state.guest = null;
    tab(null);
    fromStore();
  };
}
