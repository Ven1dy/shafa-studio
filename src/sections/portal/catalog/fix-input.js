/* Ввод цены в смете: запись с задержкой в тот проект, в котором цена введена */
import { Store } from '../../../base/store/index.js';
import { current, projectOf } from '../projects/list.js';
import { state } from '../state.js';

const DELAY = 400; // мс
const pend = new Map(); // введенные цены до записи: id строки -> { v, project, timer }

/* Цена до записи или undefined. null - поле очищено у строки без цены.
   После смены проекта цена еще не записана, но к смете открытого проекта она не относится */
export const pending = id => {
  const x = pend.get(id);
  return x?.project === Store.project ? x.v : undefined;
};

function write(id) {
  const { v, project, timer } = pend.get(id);
  clearTimeout(timer);
  pend.delete(id);
  // проект могли удалить в другой вкладке, пока ввод ждал записи
  if (projectOf(project)) Store.of(project).set('price-' + id, v);
}

/* Записывает все введенное сразу: при смене проекта ввод не ждет таймера */
export const flush = () => [...pend.keys()].forEach(write);

/* Обработчик поля цены, done вызывается после записи */
export function typed(e, done) {
  const id = e.target.dataset.pr;
  if (!id || current().closed) return;
  const t = e.target.value.trim(),
    v = parseFloat(t.replace(/\s/g, '').replace(',', '.')),
    ok = t === '' || (v >= 0 && v < 1e6);
  e.target.setAttribute('aria-invalid', !ok);
  if (!ok) return;
  clearTimeout(pend.get(id)?.timer);
  pend.set(id, {
    // пустое поле у позиции с ценой по умолчанию хранится как 0, иначе она вернулась бы в сумму
    v: t === '' ? (state.BUY.find(x => x.id === id).from ? 0 : null) : v,
    project: Store.project,
    timer: setTimeout(() => {
      write(id);
      done();
    }, DELAY),
  });
}
