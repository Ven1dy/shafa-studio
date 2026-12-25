/* Почему листов столько: расчет по площади и подтвержденный раскладкой перенос деталей на листы других плит */
import { WC } from '../../../core/calc/index.js';
import { Draw } from '../../../view/draw/index.js';
import { esc, f1, nf, pl } from '../../../base/lib/format.js';
import { mon } from './buy.js';
import { place } from './rest-view.js';

const svg = (s, k, title) => {
  const m = WC.MAT[k];
  return `<figure><figcaption>${esc(title)}</figcaption><svg viewBox="-6 -6 ${m.L + 12} ${m.W + 12}" role="img" aria-label="${esc(title)}">${Draw.sheet(s, k, {})}</svg></figure>`;
};

/* Чертежи: новые листы материала и листы, на которые добавлены перенесенные детали */
function sheets(r, now) {
  const hosts = [...new Set(r.plan.moved.map(q => `${q.k}|${q.i}`))].map(t => t.split('|'));
  return [
    ...r.plan.after.map((s, i) => svg(s, r.k, `${place({ k: r.k, i })} из ${r.plan.after.length}`)),
    ...hosts.map(([k, i]) => {
      const add = r.plan.moved.filter(q => q.k === k && q.i === +i);
      return svg({ put: [...now[k][i].put, ...add] }, k, `${place({ k, i: +i })}, добавлено деталей: ${add.length}`);
    }),
  ].join('');
}

function offer(r, rows, now, price) {
  const c = new Map();
  for (const q of r.plan.moved) {
    const t = [q.n, q.k, q.i].join('|');
    c.set(t, { n: q.n, k: q.k, i: q.i, qty: (c.get(t)?.qty || 0) + 1 });
  }
  const list = [...c.values()].map(x => {
    const p = rows[x.n - 1];
    return `<li>№${x.n} ${esc(p.name)}, ${f1(p.cL)} x ${f1(p.cW)} мм, ${x.qty} шт.: ${esc(place(x))}</li>`;
  });
  return `<p><b>${esc(WC.MAT[r.k].short)}: можно купить на лист меньше${price ? `, это ${mon(price)}` : ''}.</b> Часть деталей вырезается из свободного места листов других плит. ${r.plan.inner ? 'Стенки ящиков другого цвета видны при открытом ящике, остальные' : 'В собранном шкафу эти'} детали не видны. Кромку для них подберите к цвету плиты.</p><ul>${list.join('')}</ul><details><summary>Проверенный раскрой с переносом</summary><p class="mut small">Это предложение. Раскрой, файлы и закупка на других страницах остаются без переноса.</p>${sheets(r, now)}</details>`;
}

/* r - строка WC.fewer, now - показанные листы, price - цена листа материала */
export function why(r, rows, now, price) {
  if (r.plan) return offer(r, rows, now, price);
  const enough = Math.ceil(r.need - 1e-9) < r.n,
    text = [
      `${WC.MAT[r.k].short}: ${pl(r.n, 'лист', 'листа', 'листов')}. Детали с пропилом занимают ${nf(Math.ceil(r.need * 100) / 100, 2)} листа, `,
      enough ? 'но раскладка на меньшее число листов не нашлась.' : 'поэтому меньше листов не хватит.',
      !enough && r.must > r.room
        ? ` Перенос деталей на листы других плит лист не убирает: нужно освободить ${nf(r.must)} м², а свободно ${nf(r.room)} м².`
        : '',
      !enough && r.must <= r.room && r.has
        ? ' Перенос скрытых деталей и стенок ящиков на листы других плит проверен: лист не освобождается.'
        : '',
    ];
  return `<p>${esc(text.join(''))}</p>`;
}
