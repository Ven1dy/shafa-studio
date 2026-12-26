/* "Где что лежит": поле ввода вещей выбранного места и сохранение */
import { $ } from '../../../base/lib/dom.js';
import { Store } from '../../../base/store/index.js';
import { state } from '../state.js';
import { keyOf, merge, pack, split } from './data.js';

let cur = null; // id места, вещи которого в поле
let base = []; // вещи этого места в Store, от которых начат ввод
let dirty = false; // в поле есть несохраненный текст
let timer = 0;

/* До ответа базы записи неизвестны, сохранение затерло бы их */
export const loading = () => Store.mode === 'wait' || Store.mode === 'slow';

/* Заменяет текст, место курсора остается прежним */
function fill(items) {
  const box = $('whT'),
    at = document.activeElement === box ? box.selectionStart : -1;
  box.value = pack(items);
  if (at >= 0) box.setSelectionRange(at, at);
}

export function save() {
  clearTimeout(timer);
  if (!dirty) return;
  dirty = false;
  if (!cur || state.guest || loading()) return;
  const mine = split($('whT').value),
    all = merge(base, mine, split(Store.get(keyOf(cur)) || ''));
  base = all;
  if (pack(all) !== pack(mine)) fill(all);
  Store.set(keyOf(cur), pack(all) || null);
}

/* Несохраненный текст записью { ключ: вещи }, ввод прерывается. from - записи проекта, к которому он относится */
export function takeText(from) {
  clearTimeout(timer);
  if (!dirty) return {};
  dirty = false;
  if (!cur || state.guest || loading()) return {};
  const key = keyOf(cur);
  return { [key]: pack(merge(base, split($('whT').value), split(from.get(key) || ''))) || null };
}

/* Показывает вещи места id. Во время ввода текст меняется, только если запись изменена на другом устройстве */
export function showText(rec, id) {
  const items = rec[id] || [],
    other = cur !== id,
    changed = pack(items) !== pack(base);
  $('whT').readOnly = loading();
  cur = id;
  if (other || (!dirty && (changed || document.activeElement !== $('whT')))) {
    dirty = false;
    base = items;
    fill(items);
  }
}

/* Несохраненный текст прежнего места записывается до перехода к месту id */
export const leave = id => {
  if (cur !== id) save();
};

export function focusText() {
  $('whT').focus({ preventScroll: true });
  $('whE').scrollIntoView({ block: 'center' });
}

/* edited - вызывается при вводе, done - после выхода из поля */
export function initText(edited, done) {
  $('whT').addEventListener('input', () => {
    dirty = true;
    edited();
    clearTimeout(timer);
    timer = setTimeout(save, 500);
  });
  $('whT').addEventListener('blur', () => {
    save();
    done();
  });
  $('whT').addEventListener('keydown', e => {
    if (e.key === 'Escape') $('whT').blur();
  });
}
