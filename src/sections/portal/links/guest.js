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

const TAB = 'garderob-guest';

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

let said = ''; // сообщение о ссылке, выводится вместо описания варианта
let held = false; // ссылка ждет ответа базы: другое сообщение ее текст не заменяет

export function banner() {
  const same = !!state.guest && alike(state.guest, own()),
    other = !!state.guest && !same;
  // пока записи не загружены, размеры своего проекта неизвестны и вариант из ссылки сохраняется
  if (same && !['wait', 'slow'].includes(Store.mode)) {
    state.guest = null;
    tab(null);
  }
  $('guest').classList.toggle('bad', !other);
  $('guest').hidden = !said && !other;
  if (said || other)
    $('guest').firstChild.textContent =
      said || `Открыт другой вариант: ${about(state.guest)}. Ваш проект: ${about(own())}.`;
}

/* Сообщение до перехода в другой раздел или смены варианта. Пустая строка убирает его.
   hold - сообщение остается, пока его не уберет переход или follow() */
export function notice(text, hold = false) {
  if (held && !hold && text) return;
  held = hold;
  said = text;
  banner();
}

/* Запоминает вариант для вкладки вместе с кодом проекта: в другом проекте он не применяется */
export function tab(v) {
  said = '';
  held = false;
  if (!v) $('guest').hidden = true;
  try {
    if (v) sessionStorage.setItem(TAB, JSON.stringify({ ...v, j: Store.project }));
    else sessionStorage.removeItem(TAB);
  } catch (e) {}
}

/* Вариант этой вкладки для открытого проекта или null. Записи без кода относятся к первому проекту */
export function tabGuest() {
  try {
    const { j = Store.first, ...p } = JSON.parse(sessionStorage.getItem(TAB));
    return j === Store.project && good(p) ? p : null;
  } catch (e) {
    return null;
  }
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

/* Возврат из варианта в свой проект */
export function backHome() {
  state.guest = null;
  tab(null);
  fromStore();
}

export function initGuest() {
  $('gKeep').onclick = () => {
    keep();
    fromStore(); // проект стал своим: в раскрое учитываются свои обрезки
  };
  $('gBack').onclick = backHome;
}
