/* Раздел "Отверстия" */
import { WC } from '../../../core/calc/index.js';
import { col } from '../../../view/draw/colors.js';
import { Draw } from '../../../view/draw/index.js';
import { Film } from '../../../three/film/index.js';
import { $ } from '../../../base/lib/dom.js';
import { esc, f1, pl } from '../../../base/lib/format.js';
import { kV, press } from '../marks.js';
import { show3d } from '../model/groups.js';
import { go } from '../links/route.js';
import { state } from '../state.js';
import { Store } from '../../../base/store/index.js';

const openPart = n => {
  state.curV = state.b.variants.findIndex(v => v.n === +n);
  $('q').value = '';
  drawParts();
  drawPart();
  go('holes');
};

/* ---------- отверстия ---------- */
export function drawParts() {
  const q = $('q').value.trim().toLowerCase();
  const L = state.b.variants
    .map((v, i) => [v, i])
    .filter(([v]) => !q || (v.key + ' ' + v.name + ' ' + v.tag).toLowerCase().includes(q));
  $('plist').innerHTML =
    L.map(
      ([v, i]) =>
        `<button data-v="${i}" aria-pressed="${i === state.curV}"><b>${v.key}</b><span>${esc(v.name)}${v.tag ? ', ' + v.tag : ''}<small>${f1(v.L)} x ${f1(v.W)} мм, ${v.qty} шт.</small></span><i>${Store.has(kV(v)) ? 'готово' : v.holes.length ? v.holes.length + ' отв.' : '-'}</i></button>`,
    ).join('') || '<p class="mut">Ничего не найдено.</p>';
}

const SIDE = v => ({
  u0: ['левый торец', 0],
  u1: ['правый торец', 1],
  v0: ['нижний торец', 2],
  v1: ['верхний торец', 3],
});

export const where = (v, h) =>
  h.f
    ? h.thru
      ? 'насквозь'
      : h.f === 1
        ? 'лицо'
        : 'оборот'
    : (s => s[0] + (v.lab[s[1]] ? ` (${v.lab[s[1]]})` : ''))(SIDE(v)[h.side]);

export const xy = (v, h) => [h.f === 2 ? WC.r1(v.L - h.u) : h.u, h.v];

export function groups(v) {
  const g = {};
  v.holes.forEach(h => {
    const k = h.kind + (h.f || h.side);
    (g[k] = g[k] || { h, l: [] }).l.push(xy(v, h));
  });
  return Object.values(g).sort((a, c) => (a.h.f || 9) - (c.h.f || 9));
}

export function drawPart() {
  const v = state.b.variants[state.curV],
    r = v.row,
    two = v.holes.some(h => h.f === 2);
  $('kDr').hidden = !v.holes.length && !v.cut.length;
  press('kDr', kV(v), 'Отметить: просверлено', 'Просверлено');
  $('partT').textContent = `№${v.key} ${v.name}${v.tag ? ', ' + v.tag : ''}`;
  $('partI').textContent =
    `${f1(v.L)} x ${f1(v.W)} x ${v.mat === 'H' ? 3 : 18} мм, ${v.qty} шт., ${WC.MAT[v.mat].short}. ${v.holes.length ? pl(v.holes.length, 'отверстие', 'отверстия', 'отверстий') + ' в каждой' : 'Без сверления'}${v.cut.length ? `, ${v.cut.length} выреза ${WC.r1(v.cut[0].w)} x ${WC.r1(v.cut[0].h)} мм` : ''}.${r.note ? ' Примечание: ' + r.note + '.' : ''}`;
  $('draw').innerHTML = (two ? [1, 2] : [1])
    .map(f => {
      const d = Draw.part(v, f);
      return `<figure>${two ? `<figcaption>${f === 1 ? 'Лицо чертежа' : 'Оборот, деталь перевернута слева направо'}</figcaption>` : ''}<svg viewBox="0 0 ${d.box[0]} ${d.box[1]}" role="img" aria-label="Карта отверстий, ${f === 1 ? 'лицо' : 'оборот'}">${d.h}</svg></figure>`;
    })
    .join('');
  $('ptab').hidden = !v.holes.length;
  $('ptab').tBodies[0].innerHTML = groups(v)
    .map(
      ({ h, l }) =>
        `<tr><td><span class="dot" style="background:${col(h.kind)}"></span>${WC.KIND[h.kind].n}, ${l.length} шт.</td><td class="r">Ø${f1(h.d)} x ${h.thru ? 'насквозь' : f1(h.t)}</td><td>${esc(where(v, h))}</td><td>${l.map(p => `<span>${f1(p[0])} ; ${f1(p[1])}</span>`).join(' ')}</td></tr>`,
    )
    .join('');
}

export function initHoles() {
  $('bFilm').onclick = () => {
    go('film');
    Film.chap(state.curS);
    Film.play(true);
  };
  $('tabs').addEventListener('click', e => {
    const g = e.target.closest('[data-n]');
    if (g) openPart(g.dataset.n);
  });
  $('b3d').onclick = () => {
    show3d(state.b.variants[state.curV].n);
    go('model');
  };
  $('kDr').onclick = () => {
    const k = kV(state.b.variants[state.curV]);
    Store.set(k, !Store.has(k));
  };
  $('q').oninput = drawParts;
  $('plist').onclick = e => {
    const x = e.target.closest('[data-v]');
    if (x) {
      state.curV = +x.dataset.v;
      drawPart();
      document.querySelectorAll('#plist button').forEach(q => q.setAttribute('aria-pressed', q === x));
      if (innerWidth <= 760) $('partT').scrollIntoView({ block: 'start' });
    }
  };
}
