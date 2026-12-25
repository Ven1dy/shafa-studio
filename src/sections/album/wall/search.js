/* Содержание: поиск */
import { state } from '../state.js';
import { TXT, grid, wall } from './fill.js';
import { openWall, shutWall } from './open.js';
import { $ } from '../../../base/lib/dom.js';

export function sift() {
  const q = $('wq').value.trim().toLowerCase();
  let hit = TXT.map(() => true);
  if (q) {
    const num = q.match(/^№?\s*(\d+)$/);
    hit = TXT.map(t => t.includes(q));
    if (num) {
      const r = new RegExp('№' + num[1] + '(?!\\d)'),
        h = TXT.map(t => r.test(t));
      if (h.some(Boolean)) hit = h;
    }
  }
  let c = 0;
  grid.querySelectorAll('button').forEach(b => {
    const on = hit[b.dataset.p - 1];
    c += on;
    b.classList.toggle('dim', !on);
    b.classList.toggle('hit', !!q && on);
  });
  grid.querySelectorAll('section').forEach(g => g.classList.toggle('none', !g.querySelector('button:not(.dim)')));
  $('wn').textContent = q ? (c ? `Найдено страниц: ${c}` : 'Ничего не найдено') : `Страниц: ${state.pages.length}`;
}

export function initWallSearch() {
  $('aToc').onclick = () => (wall.hidden ? openWall() : shutWall());
  $('wx').onclick = () => shutWall();
  $('wq').oninput = sift;
  $('wq').onkeydown = e => {
    if (e.key === 'Enter') {
      const b = grid.querySelector('button:not(.dim)');
      if (b) shutWall(+b.dataset.p);
    }
  };
  grid.onclick = e => {
    const b = e.target.closest('[data-p]');
    if (b) shutWall(+b.dataset.p);
  };
}
