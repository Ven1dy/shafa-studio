/* Пометки: рисование и ластик */
import { st, press, here } from '../book/base.js';
import { to } from '../book/fly.js';
import { unpeek } from '../book/peek.js';
import { stop } from '../tools/dock.js';
import { inkOf, inkSave, inkAt, inkPut, inkKey } from './ink.js';
import { lens } from '../tools/lens.js';
import { popped, pop } from '../model3d.js';
import { state } from '../state.js';
import { $ } from '../../../base/lib/dom.js';
import { Store } from '../../../base/store/index.js';

function rub(p) {
  const L = inkOf(p.n),
    K = L.filter(l => {
      const q = l.slice(1).trim().split(' ').map(Number);
      for (let i = 0; i < q.length; i += 2) if (Math.hypot(q[i] - p.x, q[i + 1] - p.y) < 16) return false;
      return true;
    });
  if (K.length !== L.length) inkSave(p.n, K);
}

export function inkDown(e) {
  const p = inkAt(e);
  if (!p || state.fl) return;
  e.preventDefault();
  state.draws = {
    id: e.pointerId,
    n: p.n,
    l: state.pencil === 'e' ? '' : state.pencil + p.x + ' ' + p.y,
    x: p.x,
    y: p.y,
  };
  if (state.pencil === 'e') {
    rub(p);
    return;
  }
  try {
    st.setPointerCapture(e.pointerId);
  } catch (x) {}
  inkPut(p.n, inkOf(p.n).concat(state.draws.l));
}

export function inkMove(e) {
  if (e.pointerId !== state.draws.id) return;
  for (const q of e.getCoalescedEvents && e.getCoalescedEvents().length ? e.getCoalescedEvents() : [e]) {
    const p = inkAt(q);
    if (!p || p.n !== state.draws.n) continue;
    if (state.pencil === 'e') {
      rub(p);
      continue;
    }
    if (Math.hypot(p.x - state.draws.x, p.y - state.draws.y) < 3) continue;
    state.draws.x = p.x;
    state.draws.y = p.y;
    state.draws.l += ` ${p.x} ${p.y}`;
  }
  if (state.pencil !== 'e') inkPut(state.draws.n, inkOf(state.draws.n).concat(state.draws.l));
}

export function inkUp(e) {
  if (e.pointerId !== state.draws.id) return;
  const d = state.draws;
  state.draws = null;
  if (d.l && state.pencil) inkSave(d.n, inkOf(d.n).concat(d.l));
}

export function pen(c) {
  if (c && !state.pencil) {
    if (popped) pop(false);
    lens(false);
    unpeek();
    stop();
  }
  state.pencil = c || '';
  if (state.draws) {
    const n = state.draws.n;
    state.draws = null;
    inkPut(n, inkOf(n));
  }
  press($('tPen'), !!c);
  $('aPen').hidden = !c;
  st.classList.toggle('pen', !!c);
  $('aPen')
    .querySelectorAll('[data-c]')
    .forEach(b => press(b, b.dataset.c === c));
}

export function initInkDraw() {
  $('aPen').onclick = e => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.c) pen(b.dataset.c);
    else if (b.id === 'kUndo') {
      const u = state.trail.pop();
      if (u) {
        Store.set(inkKey(u[0]), u[1].join('|'));
        inkPut(u[0], u[1]);
        if (!here().includes(u[0])) to(u[0]);
      }
      b.disabled = !state.trail.length;
    }
  };
}
