/* Блоки страниц: таблицы, отметки, раскладка по высоте */
import { state } from '../state.js';
import { $ } from '../../../base/lib/dom.js';

/* ---------- страницы ---------- */
export const tb = (h, r) =>
  `<table><thead><tr>${h.map(x => `<th>${x}</th>`).join('')}</tr></thead><tbody>${r.map(a => `<tr>${a.map(x => `<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table>`;

export const tbn = (h, r) => tb(h, r).replace(/<tr><td>(\d+)</g, '<tr data-n="$1"><td>$1<');
export const mkb = (k, t) =>
  k ? `<button class="mkb" data-k="${k}" aria-pressed="false" aria-label="${t}"></button>` : '';
export const seal = (k, t) => (k ? `<i class="seal" data-k="${k}"><b>${t}</b></i>` : '');
export const bk = (t, h) => `<div class="bk"><h4>${t}</h4>${h}</div>`;

export const add = (sec, title, html, o) => {
  state.pages.push(Object.assign({ sec, title, html }, o));
};

export function measure(blocks) {
  // раскладка блоков по страницам по фактической высоте
  const m = document.createElement('div');
  m.className = 'pg';
  $('pages').append(m);
  const out = [[]];
  let y = 0;
  for (const h of blocks) {
    const e = document.createElement('div');
    e.innerHTML = h;
    m.append(e);
    const H = e.offsetHeight + 18;
    if (y + H > 978 && out[out.length - 1].length) {
      out.push([]);
      y = 0;
    }
    out[out.length - 1].push(h);
    y += H;
    e.remove();
  }
  m.remove();
  return out.map(x => x.join(''));
}
