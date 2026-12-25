/* Карточка выбранной детали */
import { WC } from '../../../core/calc/index.js';
import { $ } from '../../../base/lib/dom.js';
import { esc, f1, nf } from '../../../base/lib/format.js';
import { trio } from './tryon.js';
import { state } from '../state.js';

export function card(q) {
  state.sel = q && q.n ? q.n : null;
  const c = $('card');
  if (!q) {
    trio();
    return;
  }
  if (!q.n) {
    c.innerHTML = `<h2>${esc(q.name)}</h2><p class="mut">Покупное изделие или отметка, в раскрой не входит.</p><div class="row"><button data-a="x">Снять выделение</button></div>`;
    return;
  }
  const r = state.b.rows[q.n - 1],
    e = r.e.map(x => WC.EDGE[x].s),
    v = state.b.variants.find(v => v.ids.includes(q.id));
  c.innerHTML = `<h2>№${r.n} ${esc(r.name)}</h2><div class="big">${f1(r.L)} x ${f1(r.W)} x ${r.mat === 'H' ? 3 : 18} мм</div><dl><dt>Материал</dt><dd><i class="sw m-${r.mat}"></i>${esc(WC.MAT[r.mat].short)}</dd><dt>Количество</dt><dd>${r.qty} шт.</dd><dt>Кромка</dt><dd>длина ${esc(e[0])} / ${esc(e[1])}, ширина ${esc(e[2])} / ${esc(e[3])}</dd><dt>Вес</dt><dd>${nf((r.L * r.W * (r.mat === 'H' ? 3 * 850 : 18 * 680)) / 1e9)} кг</dd><dt>Отверстия</dt><dd>${v && v.holes.length ? v.holes.length + ' в детали' : 'нет'}${v && v.cut.length ? `, вырезов ${v.cut.length}` : ''}</dd>${r.note ? `<dt>Заметка</dt><dd>${esc(r.note)}</dd>` : ''}</dl><div class="row"><button data-a="h" data-v="${state.b.variants.indexOf(v)}">Чертеж</button><button data-a="s">На листе</button><button data-a="z">Приблизить</button><button data-a="i">Скрыть</button><button data-a="q">На телефон</button><button data-a="x">Снять</button></div>`;
}
