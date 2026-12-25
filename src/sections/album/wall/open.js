/* Содержание: открыть и закрыть */
import { halt, alive } from '../anim/play.js';
import { here, at, left } from '../book/base.js';
import { finish } from '../book/flip.js';
import { place } from '../book/layout.js';
import { unpeek } from '../book/peek.js';
import { lower, ahead } from '../book/render.js';
import { stop } from '../tools/dock.js';
import { pen } from '../ink/draw.js';
import { lens } from '../tools/lens.js';
import { popped, pop } from '../model3d.js';
import { state } from '../state.js';
import { wall, fillWall, grid, mini } from './fill.js';
import { sift } from './search.js';
import { $, calm } from '../../../base/lib/dom.js';

export function openWall() {
  if (!state.G || !wall.hidden) return;
  stop();
  unpeek();
  finish();
  halt();
  if (popped) pop(false);
  pen(false);
  lens(false);
  $('aBack').hidden = true;
  fillWall();
  $('lnote').hidden = state.doc !== 'l';
  $('wq').value = '';
  sift();
  wall.hidden = false;
  $('aToc').setAttribute('aria-expanded', true);
  const P = here();
  grid.querySelectorAll('button').forEach(b => {
    const on = P.includes(+b.dataset.p);
    b.toggleAttribute('aria-current', on);
    if (on) b.scrollIntoView({ block: 'center' });
  });
  if (calm.matches) {
    $('wq').focus({ preventScroll: true });
    return;
  }
  const r = state.G.el.getBoundingClientRect(),
    v = wall.getBoundingClientRect(),
    cx = r.left + r.width / 2,
    cy = r.top + r.height / 2;
  let i = 0;
  grid.querySelectorAll('button').forEach(b => {
    const q = b.getBoundingClientRect();
    if (q.bottom < v.top - 50 || q.top > v.bottom + 50) return;
    const h = Math.sin(+b.dataset.p * 91.7) * 34;
    b.animate(
      [
        {
          opacity: 0,
          transform: `translate(${cx - q.left - q.width / 2}px,${cy - q.top - q.height / 2}px) rotate(${h}deg) scale(1.9)`,
        },
        { opacity: 1, offset: 0.35 },
        { opacity: 1, transform: 'none' },
      ],
      { duration: 720, delay: i++ * 16, easing: 'cubic-bezier(.2,.85,.25,1)', fill: 'backwards' },
    );
  });
  wall.animate([{ backgroundColor: '#15161700' }, { backgroundColor: '#151617' }], 420);
  state.G.el.animate(
    [
      { opacity: 1, scale: 1 },
      { opacity: 0, scale: 0.86 },
    ],
    { duration: 260 },
  );
  $('wq').focus({ preventScroll: true });
}

export function shutWall(n) {
  if (wall.hidden) return;
  $('aToc').setAttribute('aria-expanded', false);
  const b = n && grid.querySelector(`[data-p="${n}"] .mini`),
    q = b && b.getBoundingClientRect();
  wall.hidden = true;
  if (n) {
    halt();
    state.s = at(n);
    place();
    lower();
    ahead();
  }
  $('aToc').focus({ preventScroll: true });
  if (calm.matches || !state.G) {
    if (n) alive();
    return;
  }
  if (!b) {
    state.G.el.animate(
      [
        { opacity: 0, scale: 0.86 },
        { opacity: 1, scale: 1 },
      ],
      { duration: 320, easing: 'ease-out' },
    );
    return;
  }
  const m = state.G.el.querySelector('.sl.' + (left(state.s) === n ? 'l' : 'r')).getBoundingClientRect(),
    c = mini(n, state.G.pw);
  c.className = 'mini flyer';
  c.style.left = m.left + 'px';
  c.style.top = m.top + 'px';
  $('p-album').append(c);
  state.G.el.animate([{ opacity: 0 }, { opacity: 0, offset: 0.55 }, { opacity: 1 }], 560);
  c.animate(
    [
      { transform: `translate(${q.left - m.left}px,${q.top - m.top}px) scale(${q.width / state.G.pw})` },
      { transform: 'none' },
    ],
    { duration: 520, easing: 'cubic-bezier(.3,.8,.25,1)' },
  ).onfinish = () => {
    c.remove();
    alive();
  };
}
