/* Лупа */
import { left, right, real, press, st } from '../book/base.js';
import { unpeek } from '../book/peek.js';
import { slot } from '../book/slots.js';
import { pen } from '../ink/draw.js';
import { popped, pop } from '../model3d.js';
import { state } from '../state.js';
import { $ } from '../../../base/lib/dom.js';

/* ---------- лупа ---------- */
export let lensOn = false;

const LZ = 2.3;
const LR = 140;
export const glass = $('aLens');

export function lensFill() {
  if (!lensOn || !state.G) return;
  const w = glass.firstChild;
  w.replaceChildren();
  [
    ['l', left(state.s)],
    ['r', right(state.s)],
  ].forEach(([q, n]) => {
    if (!real(n)) return;
    const c = slot(n).cloneNode(true);
    c.style.cssText = `position:absolute;top:0;left:${q === 'r' && !state.G.one ? state.G.pw * LZ : 0}px;transform:scale(${state.G.k * LZ})`;
    w.append(c);
  });
}

export function lensMove(e) {
  const r = state.G.el.getBoundingClientRect(),
    a = $('p-album').getBoundingClientRect(),
    x = e.clientX - r.left,
    y = e.clientY - r.top,
    inn = x > -20 && y > -20 && x < r.width + 20 && y < r.height + 20 && !state.fl;
  glass.hidden = !inn;
  if (!inn) return;
  glass.style.transform = `translate(${e.clientX - a.left - LR}px,${e.clientY - a.top - LR}px)`;
  glass.firstChild.style.transform = `translate(${LR - x * LZ}px,${LR - y * LZ}px)`;
}

export function lens(on) {
  if (on === lensOn) return;
  lensOn = on;
  press($('tLens'), on);
  st.classList.toggle('lens', on);
  if (on) {
    if (popped) pop(false);
    pen(false);
    unpeek();
    if (state.zoom) $('aZoom').click();
    lensFill();
  } else glass.hidden = true;
}
