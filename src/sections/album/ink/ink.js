/* Пометки: хранение и вывод */
import { slots, here } from '../book/base.js';
import { slot } from '../book/slots.js';
import { say } from '../tools/ribbon.js';
import { state } from '../state.js';
import { grid } from '../wall/fill.js';
import { $ } from '../../../base/lib/dom.js';
import { Store } from '../../../base/store/index.js';

/* ---------- пометки карандашом: ломаные в координатах страницы 794 x 1123 ---------- */
const INK = { r: ['#c4142b', 3, 1], b: ['#1f5fa8', 3, 1], y: ['#ffc400', 20, 0.42] };

export const inkKey = n => {
  let h = 7;
  for (const c of [state.doc, state.pages[n - 1].title, state.D.b.p.niche, state.D.b.p.H, state.D.b.p.P].join('|'))
    h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return 'ink-' + h.toString(36);
};

export const inkOf = n => {
  const v = Store.get(inkKey(n));
  return typeof v === 'string' && /^[rby][\d ]+(\|[rby][\d ]+)*$/.test(v) ? v.split('|') : [];
};

const curve = l => {
  const p = l.slice(1).trim().split(' ').map(Number);
  let d = `M${p[0]} ${p[1]}`;
  if (p.length < 5) return d + `L${(p[2] || p[0]) + 0.1} ${p[3] || p[1]}`;
  for (let i = 2; i < p.length - 2; i += 2)
    d += `Q${p[i]} ${p[i + 1]} ${(p[i] + p[i + 2]) / 2} ${(p[i + 1] + p[i + 3]) / 2}`;
  return d + `L${p[p.length - 2]} ${p[p.length - 1]}`;
};

const inkSvg = L =>
  L.map(l => {
    const c = INK[l[0]];
    return `<path d="${curve(l)}" stroke="${c[0]}" stroke-width="${c[1]}" opacity="${c[2]}"/>`;
  }).join('');

export function inkPut(n, L) {
  const h = inkSvg(L),
    f = e => {
      let v = e.querySelector(':scope>.ink');
      if (!h) {
        if (v) v.remove();
        return;
      }
      if (!v) {
        v = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        v.setAttribute('viewBox', '0 0 794 1123');
        v.setAttribute('class', 'ink');
        e.append(v);
      }
      if (v.dataset.h !== h) {
        v.innerHTML = h;
        v.dataset.h = h;
      }
    };
  const p = $('pages').children[n - 1];
  if (!p) return;
  f(p);
  if (slots.has(n)) f(slots.get(n));
  if (state.G) state.G.el.querySelectorAll(`.leaf .pg[data-n="${n}"]`).forEach(f);
  if (state.wallFor) {
    const m = grid.querySelector(`[data-p="${n}"] .pg`);
    if (m) f(m);
  }
}

export function inks() {
  if (!state.pages.length || state.dirty[state.doc] || !state.D) return;
  for (let n = 1; n <= state.pages.length; n++)
    inkPut(n, state.draws && state.draws.l && state.draws.n === n ? inkOf(n).concat(state.draws.l) : inkOf(n));
}

export function inkAt(e) {
  for (const n of here()) {
    const r = slot(n).getBoundingClientRect();
    if (e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom)
      return {
        n,
        x: Math.round(((e.clientX - r.left) / r.width) * 794),
        y: Math.round(((e.clientY - r.top) / r.height) * 1123),
      };
  }
  return null;
}

export function inkSave(n, L) {
  const v = L.join('|');
  if (v.length > 40000) {
    say('На этой странице больше нет места для пометок');
    inkPut(n, inkOf(n));
    return;
  }
  state.trail.push([n, inkOf(n)]);
  if (state.trail.length > 60) state.trail.shift();
  Store.set(inkKey(n), v);
  inkPut(n, L);
  $('kUndo').disabled = false;
}
