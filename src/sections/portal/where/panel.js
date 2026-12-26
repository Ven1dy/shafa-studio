/* "Где что лежит": боковая панель, поиск вещи, выбор места, перенос записей */
import { WC } from '../../../core/calc/index.js';
import { $, calm } from '../../../base/lib/dom.js';
import { Store } from '../../../base/store/index.js';
import { Scene } from '../../../three/scene/index.js';
import { state } from '../state.js';
import { pack, records } from './data.js';
import { listHtml, lostHtml } from './html.js';
import { canUndo, forget, initLost } from './lost.js';
import { focusText, initText, leave, loading, showText } from './text.js';

let picked = false; // место выбрано после ввода запроса, поле ввода вещей снова показано
let folded = false; // боковая панель была скрыта до включения инструмента
const shown = {}; // разметка частей панели: без изменений она не заменяется, фокус и список "Куда" сохраняются

const phone = () => innerWidth <= 760;
const things = () => (state.guest ? {} : records(Store.all()));

function put(id, html) {
  if (shown[id] === html) return;
  shown[id] = html;
  const box = $(id),
    at = [...box.querySelectorAll('button')].indexOf(document.activeElement),
    chosen = [...box.querySelectorAll('select')].map(s => [s.name, s.value]);
  box.innerHTML = html;
  for (const s of box.querySelectorAll('select')) {
    const old = chosen.find(x => x[0] === s.name);
    if (old && [...s.options].some(o => o.value === old[1])) s.value = old[1];
  }
  if (at >= 0) box.querySelectorAll('button')[at]?.focus({ preventScroll: true });
}

/* Скрытая боковая панель открывается на время работы инструмента */
function unfold(on) {
  if (phone()) return;
  const app = $('p-model'),
    wide = app.classList.contains('wide');
  if (on === wide && (on || folded)) app.querySelector('.fold').click();
  folded = on && (wide || folded);
}

/* Строка на сцене: ее видно на телефоне, во весь экран и при скрытой боковой панели */
function bar(cur, name, text) {
  $('whB').textContent = name || 'Место не выбрано';
  if (!cur) $('whC').textContent = 'Нажмите на полку, ящик или проем';
  else $('whC').textContent = state.guest ? '' : text || 'Вещи не записаны';
  $('whW').hidden = !cur || !!state.guest;
}

function hint(cur, query) {
  if (state.guest) return 'Открыт другой вариант шкафа. Записи о вещах относятся к вашему проекту и здесь не показаны.';
  if (loading()) return 'Записи загружаются, ввод откроется после загрузки.';
  return cur || query.trim() ? '' : 'Нажмите на полку, ящик или проем на модели или выберите место в списке.';
}

/* Обновляет панель. Вызывается при смене инструмента, места, расчета и записей */
export function showWhere() {
  const on = Scene.is('where'),
    cur = Scene.place;
  leave(cur);
  if ($('whP').hidden === on) unfold(on);
  $('whP').hidden = $('whbar').hidden = !on;
  $('whP').parentNode.classList.toggle('where', on);
  if (!on) {
    forget();
    return;
  }
  const rec = things(),
    places = WC.places(state.b),
    query = state.guest ? '' : $('whQ').value,
    name = cur ? WC.placeName(state.b, cur) : '';
  showText(rec, cur);
  $('whE').hidden = !cur || (!!query.trim() && !picked);
  $('whN').textContent = name;
  $('whI').hidden = $('whF').hidden = !!state.guest;
  bar(cur, name, pack(rec[cur] || []));
  $('whH').textContent = hint(cur, query);
  $('whU').hidden = !canUndo();
  put('whG', lostHtml(state.b, rec, places));
  put('whL', listHtml(state.b, rec, places, query, cur));
}

/* Место из списка: камера подлетает, на телефоне страница прокручивается к модели */
function choose(id) {
  if (!WC.places(state.b).some(p => p.id === id)) {
    $('whG').scrollIntoView({ block: 'start' });
    return;
  }
  Scene.toPlace(id);
  if (phone()) {
    document.activeElement.blur();
    scrollTo({ top: 0, behavior: calm.matches ? 'auto' : 'smooth' });
  }
}

function initSearch() {
  $('whQ').addEventListener('input', () => {
    picked = false;
    showWhere();
  });
  $('whQ').addEventListener('keydown', e => {
    const first = e.key === 'Enter' && $('whQ').value.trim() && $('whL').querySelector('[data-p]');
    if (first) choose(first.dataset.p);
  });
  $('whL').onclick = e => {
    const x = e.target.closest('[data-p]');
    if (x) choose(x.dataset.p);
  };
}

export function initWhere() {
  // после новых правок возврат переноса затер бы их
  initText(forget, showWhere);
  initSearch();
  initLost();
  Scene.onPlace(() => {
    picked = true;
    showWhere();
  });
  // при смене проекта панель обновляет calc()
  Store.on(why => why === 'open' || showWhere());
  $('whX').onclick = () => Scene.tool('where', false);
  $('whW').onclick = () => {
    picked = true;
    if (document.fullscreenElement) document.exitFullscreen();
    const late = !phone() && $('p-model').classList.contains('wide');
    if (late) unfold(true);
    showWhere();
    // скрытая панель становится видимой через 0,28 с, до этого поле не принимает фокус
    if (late) setTimeout(focusText, 320);
    else focusText();
  };
}
