/* Содержание: миниатюры страниц */
import { CLR, small } from '../book/base.js';
import { done } from '../config.js';
import { state } from '../state.js';
import { $ } from '../../../base/lib/dom.js';
import { esc } from '../../../base/lib/format.js';

/* ---------- содержание: страницы раскладываются из книги ---------- */
export const wall = $('wall');

export const grid = $('toc');
export let TXT = [];

export function mini(n, w) {
  const m = document.createElement('span');
  m.className = 'mini';
  const e = $('pages').children[n - 1].cloneNode(true),
    k = w / 794;
  m.style.cssText = `width:${w}px;height:${Math.round(1123 * k)}px`;
  e.style.transform = `scale(${k})`;
  m.append(e);
  return m;
}

export function fillWall() {
  const key = done[state.doc];
  if (state.wallFor === key) return;
  state.wallFor = key;
  grid.replaceChildren();
  let sec = null,
    box = null;
  TXT = state.pages.map(p =>
    (
      p.sec +
      ' ' +
      p.title +
      ' ' +
      p.html
        .replace(/<style[^]*?<\/style>/g, '')
        .replace(/<[^>]+>/g, ' ')
        .replace(/&#(\d+);/g, (a, c) => String.fromCharCode(c))
        .replace(/&\w+;/g, ' ')
    ).toLowerCase(),
  );
  state.pages.forEach((p, i) => {
    const t = p.sec || 'Начало';
    if (t !== sec) {
      sec = t;
      const g = document.createElement('section');
      g.innerHTML = `<h3 style="--c:${CLR[t] || '#8a6a4f'}">${t}</h3><div></div>`;
      grid.append(g);
      box = g.lastChild;
    }
    const b = document.createElement('button');
    b.dataset.p = i + 1;
    b.append(mini(i + 1, small() ? Math.floor((innerWidth - 56) / 3) : 128));
    b.insertAdjacentHTML(
      'beforeend',
      `<span><i>${i + 1}</i> ${esc(p.title.replace(/^Детали и отверстия, /, 'Детали, ').replace(/^Сборка, ш/, 'Ш'))}${p.note ? `<small>${esc(p.note)}</small>` : ''}</span>`,
    );
    box.append(b);
  });
}
