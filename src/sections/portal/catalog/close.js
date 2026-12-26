/* Закрытие проекта с сохранением сметы и открытие снова */
import { packBill } from '../../../core/catalog/index.js';
import { backHome } from '../links/guest.js';
import { state } from '../state.js';
import { price } from '../tabs/buy.js';
import { jobSums } from '../tabs/jobs.js';
import { money } from '../tabs/decor-view.js';
import { billSum, origin } from './bill.js';
import { flush } from './fix-input.js';
import { closeProject, fixed, reopenProject } from './rates.js';

const lineOf = x => ({
  id: x.id,
  g: x.g,
  n: x.n,
  w: x.w,
  q: x.q,
  u: x.u,
  p: price(x),
  origin: origin(x),
  // пустые поля в запись не попадают
  from: x.from && {
    p: x.from.p,
    as: x.from.as || undefined,
    url: x.from.url || undefined,
    also: x.from.also || undefined,
    file: x.from.file || undefined,
  },
});

/* Сохраняется смета проекта, поэтому открытый вариант сначала заменяется проектом */
export function closeWithBill() {
  if (state.guest) backHome();
  flush();
  const jobs = jobSums(price).list.map(({ id, name, q, u, p, own }) => ({ id, name, q, u, p, own }));
  closeProject(packBill({ lines: state.BUY.map(lineOf), jobs }));
}

/* Смета считается заново, из каталога добавляются цены товаров, у которых их не было: сумма может измениться.
   Возвращает сообщение об этом */
export function reopenWithReport() {
  const before = billSum(price),
    old = fixed()?.rates || {};
  reopenProject();
  const added = Object.keys(fixed()?.rates || {}).filter(k => !old[k]).length,
    diff = billSum(price) - before;
  return [
    'Проект открыт.',
    added ? `Из каталога добавлены цены товаров, у которых цены не было: ${added}.` : '',
    Math.abs(diff) < 0.5 ? 'Сумма сметы прежняя.' : `Смета посчитана заново, изменение суммы: ${money(diff)}.`,
  ]
    .filter(Boolean)
    .join(' ');
}
