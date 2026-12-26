/* Плоская анимация распила */
import { WC } from '../../../core/calc/index.js';
import { Draw } from '../../../view/draw/index.js';
import { state } from '../state.js';
import { $ } from '../../../base/lib/dom.js';

/* ---------- 2D кадры ---------- */
export const svg = (vb, h) => {
  $('fsvg').innerHTML = `<svg viewBox="${vb}" role="img" aria-label="Анимация">${h}</svg>`;
  return $('fsvg').firstChild;
};

export const cap = (t, s) => {
  const c = $('fcap');
  c.children[0].textContent = t;
  c.children[1].textContent = s;
};

const teeth = r => {
  let d = '';
  for (let i = 0; i < 24; i++) {
    const a = (i * Math.PI) / 12,
      q = a + 0.2;
    d += `${i ? 'L' : 'M'}${r * Math.cos(a)} ${r * Math.sin(a)}L${r * 0.86 * Math.cos(q)} ${r * 0.86 * Math.sin(q)}`;
  }
  return d + 'Z';
};

export function cutFrame(g, u) {
  const s = g.s,
    m = WC.size(s, g.k),
    id = 'c' + g.k + g.i;
  if (state.key !== id) {
    state.key = id;
    svg(
      `-90 -90 ${m.L + 180} ${m.W + 490}`,
      Draw.sheet(s, g.k, { cuts: 0 }) +
        `<path id="fDone" fill="none" stroke="var(--red)" stroke-width="7"/><path id="fNow" fill="none" stroke="var(--red)" stroke-width="10"/><path id="fNext" fill="none" stroke="var(--red)" stroke-width="5" stroke-dasharray="34 22"/><g id="fSaw"><path d="${teeth(95)}" fill="#8d8a86" stroke="#241a15" stroke-width="5"/><circle r="26" fill="#241a15"/></g>`,
    );
  }
  const n = Math.max(0, Math.min(g.c, s.cuts.length)),
    ln = (c, p) => `M${c.x} ${c.y}${c.v ? 'v' : 'h'}${c.len * p}`;
  $('fDone').setAttribute(
    'd',
    s.cuts
      .slice(0, n)
      .map(c => ln(c, 1))
      .join(''),
  );
  const c = s.cuts[g.c],
    saw = $('fSaw');
  document
    .querySelectorAll('#fsvg g[data-i]')
    .forEach(e => e.setAttribute('opacity', s.put[e.dataset.i].done <= n ? 1 : 0));
  if (c) {
    $('fNow').setAttribute('d', ln(c, u));
    $('fNext').setAttribute('d', ln(c, 1));
    saw.setAttribute(
      'transform',
      `translate(${c.x + (c.v ? 0 : c.len * u)} ${c.y + (c.v ? c.len * u : 0)}) rotate(${(state.time * 900) % 360})`,
    );
    saw.setAttribute('opacity', 1);
  } else {
    $('fNow').setAttribute('d', '');
    $('fNext').setAttribute('d', '');
    saw.setAttribute('opacity', 0);
  }
  cutText(g, u);
}

export function cutText(g) {
  const s = g.s,
    m = WC.size(s, g.k),
    [what, whose] = s.piece ? ['обрезок', 'обрезка'] : ['лист', 'листа'],
    n = Math.max(0, Math.min(g.c, s.cuts.length)),
    c = s.cuts[g.c],
    ready = s.put.filter(q => q.done <= n).length;
  cap(
    `${WC.sheetName(g)}: ${c ? `рез ${n + 1} из ${s.cuts.length}` : n ? what + ' раскроен' : `${what} ${m.L} x ${m.W}`}`,
    c
      ? `${c.trim ? 'Обрезка края' : c.v ? 'Поперек листа' : 'Вдоль листа'}, ${Math.round(c.len)} мм. Готово деталей: ${ready} из ${s.put.length}`
      : n
        ? `Деталей ${s.put.length}, занято ${Math.round(s.used * 100)} % ${whose}`
        : `Пропил ${WC.KERF} мм, ${WC.trims(s) ? `обрезка края ${WC.TRIM} мм` : 'край не обрезается'}`,
  );
}
