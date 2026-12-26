/* Двери, ящики и кнопки показа */
import { $ } from '../../../base/lib/dom.js';
import { draw } from '../render/loop.js';
import { apply } from '../input/select.js';
import { open } from '../render/stage.js';
import { state } from '../state.js';

const DR = () => [
  ...new Set(state.b.parts.filter(q => q.move && q.move.t === 'drawer' && q.move.id !== 'n').map(q => q.move.id)),
];

// шкаф без дверей всегда открыт
export const doorsOpen = () => !state.b.p.doors || !!(open.dl && open.dr);

/* Кнопки видны, только если в шкафу есть двери и ящики */
export function doorButtons() {
  const D = DR();
  $('bDoors').hidden = !state.b.p.doors;
  $('bDraw').hidden = !D.length;
  for (const id in open)
    if (/^s/.test(id) && !D.includes(id)) {
      delete open[id];
      delete state.cur[id]; // иначе ящик вернется в шкаф выдвинутым
    }
  sync();
}

// ящик тумбы и левая дверь мешают друг другу
export function sync() {
  if (state.b.p.doors && open.n && open.dl) {
    if (state.was.n) open.n = false;
    else open.dl = false;
  }
  state.was = { n: open.n, dl: open.dl };
  $('bDoors').setAttribute('aria-pressed', doorsOpen());
  $('bDraw').setAttribute(
    'aria-pressed',
    DR().every(i => open[i]),
  );
  $('bTum').setAttribute('aria-pressed', !!open.n);
}

export function initDoors() {
  $('bDoors').onclick = () => {
    const t = !doorsOpen();
    open.dl = open.dr = t;
    sync();
    draw();
  };
  $('bDraw').onclick = () => {
    const D = DR(),
      t = !D.every(i => open[i]);
    D.forEach(i => (open[i] = t));
    if (t) open.dl = open.dr = true;
    sync();
    draw();
  };
  $('bTum').onclick = () => {
    open.n = !open.n;
    sync();
    draw();
  };
  $('bDim').onclick = e => {
    state.showDim = !state.showDim;
    e.currentTarget.setAttribute('aria-pressed', state.showDim);
    apply();
    draw();
  };
  $('bFurn').onclick = e => {
    state.showFurn = !state.showFurn;
    e.currentTarget.setAttribute('aria-pressed', state.showFurn);
    apply();
    draw();
  };
}
