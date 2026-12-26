/* Ввод цены в каталоге: проверка, запись с задержкой, возврат цены прайса */
import { parseNum } from '../../../base/lib/format.js';
import { catalogPrice, ownRate, setRate } from './rates.js';
import { markRow } from './row.js';

const DELAY = 400; // мс от последнего нажатия до записи
const MAX = 1e7; // грн, большую цену не принимает и core/catalog
const wait = new Map(); // строка таблицы -> таймер записи
let before = () => {};

/* Цена, 0 для пустого поля или null для неверного значения. Запятая в конце - число набрано не до конца */
function read(text) {
  const v = parseNum(text.replace(/(\d)\s*[.,]\s*$/, '$1'));
  if (v === null) return 0;
  return v > 0 && v < MAX ? v : null;
}

/* Ввод еще не записан, поле в фокусе или содержит ошибку: значение поля не заменяется */
export const editing = row =>
  wait.has(row) || document.activeElement === row.input || row.input.getAttribute('aria-invalid') === 'true';

function save(row) {
  clearTimeout(wait.get(row));
  if (!wait.delete(row)) return;
  const v = read(row.input.value),
    { key, p } = row.g,
    next = v === p ? 0 : v; // цена прайса хранится в коде, своя запись не нужна
  if (next === (ownRate(key)?.p || 0)) return;
  before(row);
  setRate(key, next, 'вписана вручную');
}

const saveAll = () => [...wait.keys()].forEach(save);

function typed(row) {
  const ok = read(row.input.value) !== null;
  clearTimeout(wait.get(row));
  wait.delete(row);
  markRow(row, ok ? '' : 'Введите число больше 0, например 24,67. Значение не сохранено.');
  if (!ok) return;
  // первую цену товара проект, открытый в другой вкладке, фиксирует сразу, поэтому набранная не полностью
  // не записывается: она сохраняется по Enter, при уходе фокуса или со страницы
  wait.set(row, catalogPrice(row.g.key) ? setTimeout(() => save(row), DELAY) : 0);
}

function back(row) {
  // кнопка скрывается: фокус с клавиатуры переходит в поле, касание экрана клавиатуру не открывает
  const focus = row.back.matches(':focus-visible');
  clearTimeout(wait.get(row));
  wait.delete(row);
  markRow(row, '');
  setRate(row.g.key, 0);
  if (focus) row.input.focus();
}

/* rowOf(элемент) - строка таблицы, on.before(row) - цена будет записана, on.done(row) - ввод в строке закончен */
export function initRowEdit(list, rowOf, on) {
  before = on.before;
  list.addEventListener('input', e => typed(rowOf(e.target)));
  // Enter дает change без ухода фокуса
  list.addEventListener('change', e => save(rowOf(e.target)));
  list.addEventListener('focusout', e => {
    const row = rowOf(e.target);
    if (e.target !== row?.input) return;
    save(row);
    // activeElement меняется после события
    setTimeout(() => on.done(row));
  });
  list.addEventListener('click', e => e.target.closest('[data-back]') && back(rowOf(e.target)));
  addEventListener('hashchange', saveAll);
  addEventListener('pagehide', saveAll);
  document.addEventListener('visibilitychange', () => document.hidden && saveAll());
}
