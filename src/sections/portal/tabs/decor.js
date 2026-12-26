/* Раздел "Сравнение материалов" в закупке: выбор замены, таблица, замена в проекте */
import { WC } from '../../../core/calc/index.js';
import { $ } from '../../../base/lib/dom.js';
import { esc } from '../../../base/lib/format.js';
import { Store } from '../../../base/store/index.js';
import { Scene } from '../../../three/scene/index.js';
import { calc } from '../calc.js';
import { keep } from '../links/guest.js';
import { go } from '../links/route.js';
import { trio } from '../model/tryon.js';
import { state } from '../state.js';
import { compare } from './decor-compare.js';
import { decor, DECORS, packM } from './decor-list.js';
import { decorTint } from './decor-look.js';
import { card, money, total } from './decor-view.js';

const KEYS = ['F', 'B', 'D'];
const pick = { F: '', B: '', D: '' }; // выбранная замена: id декора, home - исходная плита, пусто - не выбрана
let stale = true; // раздел скрыт или расчет изменился: таблица перерисовывается при показе
let note = '';

const chosen = k => (pick[k] === 'home' ? undefined : decor(pick[k]));
const current = () => Object.fromEntries(KEYS.map(k => [k, WC.MAT[k].decor]));

/* Перерисовка. Раскрой замены считается только для выбранных плит и только на открытой вкладке */
export function decors() {
  stale = $('p-buy').hidden;
  if (stale) return;
  for (const k of KEYS) if (pick[k] && chosen(k) === WC.MAT[k].decor) pick[k] = '';
  const list = KEYS.filter(k => pick[k]).map(k => ({ k, ...compare(k, chosen(k)) })),
    used = KEYS.filter(k => WC.MAT[k].decor),
    focus = document.activeElement && document.activeElement.id;
  $('bVar').innerHTML =
    `<h3>Сравнение материалов</h3><p class="mut">Выберите плиту на замену. Раскрой считается заново под ее лист, разница видна сразу, проект не меняется.</p>${used.length ? `<p>В проекте заменены: ${used.map(k => `${WC.MAT[k].use} - ${esc(WC.MAT[k].short)}`).join('; ')}. <button data-v="home">Вернуть исходные материалы</button></p>` : ''}<div class="dvs">${KEYS.map(
      k =>
        card(
          k,
          pick[k],
          list.find(x => x.k === k),
        ),
    ).join('')}</div>${list.length ? total(list) : ''}<p id="dvM" role="status">${esc(note)}</p>`;
  if (/^dv-/.test(focus)) $(focus).focus({ preventScroll: true });
}

/* Открыт другой проект: выбранные замены относились к прежнему */
export function forgetPicks() {
  for (const k of KEYS) pick[k] = '';
  note = '';
}

/* Открывает сравнение из карточки примерки */
export function openCompare(k, id) {
  pick[k] = id;
  note = '';
  go('buy');
  // раздел становится видимым после события hashchange
  setTimeout(() => {
    decors();
    $('bVar').scrollIntoView();
  }, 60);
}

/* Разница для карточки примерки: текст и кнопка перехода к таблице */
export function decorNote(k, d) {
  if (!d || d === WC.MAT[k].decor || (d.home === k && !WC.MAT[k].decor)) return '';
  const home = d.home === k,
    { diff, big } = compare(k, home ? undefined : d),
    t = big.length
      ? 'детали не помещаются на лист'
      : `${money(diff.sum)}${diff.gaps.includes('edge') ? ' без учета кромки' : ''}`;
  return `<p class="small">${esc(d.short)} вместо ${esc(WC.MAT[k].short)}: <b>${t}</b></p><button data-var="${home ? 'home' : d.id}" data-k="${k}">Сравнить цену</button>`;
}

/* Записывает декоры в проект. Параметр M проходит тот же путь, что размеры ниши */
function take(o) {
  const M = packM(o),
    { niche, H, P, S } = state.b.p;
  keep();
  Store.set('decors', M || null);
  Scene.wear({ F: null, B: null, D: null }, true);
  for (const k of KEYS) pick[k] = '';
  calc({ niche, H, P, S, M });
}

async function tryOn() {
  const o = {},
    id = Store.project;
  for (const k of KEYS) if (pick[k]) o[k] = await decorTint(chosen(k) || DECORS.find(d => d.home === k));
  if (Store.project !== id) return; // пока рисунок плиты загружался, открыт другой проект
  go('model');
  Scene.clear();
  Scene.wear(o);
  state.tryK = '';
  trio();
}

export function initDecors() {
  $('bVar').onchange = e => {
    if (!/^dv-/.test(e.target.id)) return;
    pick[e.target.id.slice(3)] = e.target.value;
    note = '';
    decors();
  };
  $('bVar').onclick = e => {
    const b = e.target.closest('[data-v]');
    if (!b) return;
    if (b.dataset.v === 'try') tryOn();
    else {
      const home = b.dataset.v === 'home',
        o = home ? {} : current();
      if (!home) for (const k of KEYS) if (pick[k]) o[k] = chosen(k);
      note = home
        ? 'Возвращены исходные материалы, проект пересчитан.'
        : 'Материалы в проекте заменены. Пересчитаны раскрой, детализация, смета, альбом, Excel и DXF.';
      take(o);
    }
  };
  new ResizeObserver(() => stale && decors()).observe($('bVar'));
  // при смене проекта таблицу обновляет calc()
  Store.on(why => ['mode', 'open'].includes(why) || decors());
}
