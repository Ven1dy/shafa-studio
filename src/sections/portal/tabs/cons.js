/* Состав шкафа: выбор числа ящиков, секций и дверей, влияние на детали и смету */
import { WC } from '../../../core/calc/index.js';
import { $ } from '../../../base/lib/dom.js';
import { esc, pl } from '../../../base/lib/format.js';
import { calc } from '../calc.js';
import { count } from '../compare/cases.js';
import { keep } from '../links/guest.js';
import { mixText, saveMix } from '../mix.js';
import { state } from '../state.js';
import { Verify } from '../../../core/verify/index.js';
import { price } from './buy.js';

const range = n => Array.from({ length: n }, (_, i) => i);

/* Настройки: подпись, варианты [значение, текст], текущее значение, поля состава для выбранного варианта */
const SETS = [
  {
    t: 'Ящики слева',
    list: range(6).map(n => [n, n]),
    get: p => p.drawers[0],
    put: (p, n) => ({ drawers: [n, p.drawers[1]] }),
  },
  {
    t: 'Ящики справа',
    list: range(6).map(n => [n, n]),
    get: p => p.drawers[1],
    put: (p, n) => ({ drawers: [p.drawers[0], n] }),
  },
  {
    t: 'Секции над проходом',
    list: range(4).map(n => [n, n + 1]),
    get: p => p.walls,
    put: (p, walls) => ({ walls }),
  },
  {
    t: 'Двери',
    list: [
      [2, 'Две двери'],
      [1, 'Одна'],
      [0, 'Без дверей'],
    ],
    get: p => p.doors,
    put: (p, doors) => ({ doors }),
  },
];

/* Итоги варианта: T, строки закупки, число листов */
const measure = (T, buy) => ({ T, buy, sheets: T.cuts.reduce((a, c) => a + c.sheets, 0) });

const grn = v => Math.round(v).toLocaleString('ru-RU').replace(/\s/g, ' ');
const sum = m => Math.round(m.buy.reduce((a, x) => a + price(x) * x.q, 0));

/* Итоги и разница с исходным составом при тех же размерах */
function totals() {
  const start = count({ ...state.b.p, ...WC.MIX }),
    now = measure(state.T, state.BUY),
    old = measure(start.T, start.list),
    word = (n, ...w) => pl(n, ...w).replace(/^\S+ /, '');
  $('mixN').innerHTML = [
    [now.T.pcs, old.T.pcs, word(now.T.pcs, 'деталь', 'детали', 'деталей')],
    [now.T.drilled, old.T.drilled, word(now.T.drilled, 'отверстие', 'отверстия', 'отверстий')],
    [now.sheets, old.sheets, word(now.sheets, 'лист', 'листа', 'листов')],
    [sum(now), sum(old), 'грн по смете'],
  ]
    .map(
      ([n, was, t]) =>
        `<div><b>${grn(n)}</b>${t}${n === was ? '' : `<i>${n > was ? '+' : '-'}${grn(Math.abs(n - was))}</i>`}</div>`,
    )
    .join('');
}

export function cons() {
  const { p } = state.b,
    text = mixText(p);
  SETS.forEach((s, i) => {
    const why = new Set();
    for (const e of $('mixF').querySelectorAll(`[data-s="${i}"]`)) {
      const v = +e.dataset.v,
        no = Verify.mixWhy({ ...p, ...s.put(p, v) });
      e.disabled = !!no;
      e.title = no;
      e.setAttribute('aria-pressed', s.get(p) === v);
      if (no) why.add(no + '.');
    }
    $('mixW' + i).textContent = [...why].join(' ');
  });
  $('mixT').textContent = text ? `Сейчас: ${text}. Разница указана с исходным составом.` : 'Сейчас исходный состав.';
  $('mixB').disabled = !text;
  totals();
}

/* Размеры ниши передаются явно: без них calc берет исходные 1650, 2697 и 694 */
const apply = mix => {
  const { niche, H, P } = state.b.p;
  keep();
  calc({ niche, H, P, ...mix });
  saveMix(state.b.p);
};

export function initCons() {
  $('cons').innerHTML =
    `<h3>Состав шкафа</h3><p class="mut">Ящики стоят снизу. Если их меньше пяти, выше до высоты 1010 мм будут открытые полки. Модель, раскрой, отверстия и смета пересчитаются.</p><div id="mixF">${SETS.map(
      (s, i) =>
        `<div class="mix"><span id="mixL${i}">${esc(s.t)}</span><div class="seg" role="group" aria-labelledby="mixL${i}" aria-describedby="mixW${i}">${s.list.map(([v, t]) => `<button data-s="${i}" data-v="${v}">${t}</button>`).join('')}</div><small id="mixW${i}" class="mut"></small></div>`,
    ).join(
      '',
    )}</div><div class="nums" id="mixN"></div><p id="mixT" class="mut small" role="status"></p><div class="row"><button id="mixB">Вернуть исходный состав</button></div>`;
  $('mixF').onclick = e => {
    const x = e.target.closest('[data-s]');
    if (!x || x.getAttribute('aria-pressed') === 'true') return;
    apply(SETS[x.dataset.s].put(state.b.p, +x.dataset.v));
  };
  $('mixB').onclick = () => apply(WC.MIX);
}
