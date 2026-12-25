/* Список групп деталей */
import { $ } from '../../../base/lib/dom.js';
import { esc, f1 } from '../../../base/lib/format.js';
import { card } from './card.js';
import { state } from '../state.js';
import { Scene } from '../../../three/scene/index.js';

export function groups2() {
  const t = $('q2').value.trim().toLowerCase();
  $('groups').innerHTML =
    Scene.LAY.map(([k, name]) => {
      const codes = [...new Set(state.b.parts.filter(q => q.layer === k).map(q => q.n))]
        .map(n => state.b.rows[n - 1])
        .filter(r => !t || (r.n + ' ' + r.name).toLowerCase().includes(t));
      if (!codes.length) return '';
      const ex = t || state.opened === k,
        cnt = codes.reduce((a, r) => a + r.qty, 0),
        on = Scene.vis(k);
      return `<div class="grp"><div class="gh"><button class="gt" data-g="${k}" aria-expanded="${!!ex}">${name}<i>${cnt}</i></button><button class="eye" data-e="${k}" aria-pressed="${on}" aria-label="${name}: показывать на модели">${on ? 'Скрыть' : 'Показать'}</button></div>${ex ? `<div class="list">${codes.map(r => `<button data-n="${r.n}" aria-pressed="${r.n === state.sel}"><b>${r.n}</b><span>${esc(r.name)}<small>${f1(r.L)} x ${f1(r.W)} мм</small></span><i>${r.qty} шт.</i></button>`).join('')}</div>` : ''}</div>`;
    }).join('') || '<p class="mut">Ничего не найдено.</p>';
  if (Scene.hidden)
    $('groups').insertAdjacentHTML(
      'afterbegin',
      `<div class="row"><button data-un="1">Вернуть скрытые детали: ${Scene.hidden}</button></div>`,
    );
}

export const show3d = n => {
  const q = state.b.parts.find(q => q.n === n);
  state.opened = q.layer;
  Scene.pick(n);
  card(q);
  groups2();
};

export function initModelGroups() {
  $('groups').onclick = e => {
    const x = e.target.closest('button');
    if (!x) return;
    const d = x.dataset;
    if (d.un) {
      Scene.unhide();
      groups2();
    } else if (d.g) {
      state.opened = state.opened === d.g ? '' : d.g;
      groups2();
      $('groups').querySelector(`[data-g="${d.g}"]`).focus();
    } else if (d.e) {
      Scene.layer(d.e, !Scene.vis(d.e));
      groups2();
    } else if (+d.n === state.sel) {
      Scene.clear();
      card(null);
      groups2();
    } else show3d(+d.n);
  };
}
