/* Лента-закладка и кнопки инструментов */
import { at, press, here } from '../book/base.js';
import { unpeek } from '../book/peek.js';
import { stop } from './dock.js';
import { pen } from '../ink/draw.js';
import { lens, lensOn } from './lens.js';
import { pop, popped } from '../model3d.js';
import { state } from '../state.js';
import { shutWall } from '../wall/open.js';
import { $, calm } from '../../../base/lib/dom.js';
import { Store } from '../../../base/store/index.js';

/* ---------- лента-закладка ---------- */
export let rib = 0;

/* У каждого проекта своя закладка, у первого прежний ключ */
const key = () => 'garderob-ribbon' + (Store.project === Store.first ? '' : '-' + Store.project);

export function readRibbon() {
  rib = 0;
  try {
    rib = +localStorage.getItem(key()) || 0;
  } catch (e) {}
}

export function ribbon(sw) {
  const e = state.G.el.querySelector('.rb'),
    on = state.doc === 'a' && rib > 0 && rib <= state.pages.length,
    cur = on && at(rib) === state.s;
  press($('tRib'), cur);
  $('tRib').disabled = state.doc !== 'a';
  e.hidden = !on;
  if (!on) return;
  e.classList.toggle('in', cur);
  e.textContent = rib;
  const t = cur ? `Закладка на странице ${rib}` : `Открыть закладку, страница ${rib}`;
  e.title = t;
  e.setAttribute('aria-label', t);
  if (sw && !calm.matches)
    e.animate(
      [
        { rotate: '0deg' },
        { rotate: '13deg' },
        { rotate: '-8deg' },
        { rotate: '4deg' },
        { rotate: '-2deg' },
        { rotate: '0deg' },
      ],
      { duration: 900, easing: 'ease-in-out' },
    );
}

function lay() {
  const n = here().slice(-1)[0];
  rib = rib && at(rib) === state.s ? 0 : n;
  try {
    rib ? localStorage.setItem(key(), rib) : localStorage.removeItem(key());
  } catch (e) {}
  ribbon();
  const e = state.G.el.querySelector('.rb');
  if (rib && !calm.matches)
    e.animate([{ clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0 0)' }], {
      duration: 520,
      easing: 'cubic-bezier(.3,.8,.3,1)',
    });
  say(rib ? `Закладка на странице ${rib}` : 'Закладка убрана');
}

let sayT = 0;

export function say(t) {
  const e = $('aBack').nextElementSibling;
  e.textContent = t;
  e.hidden = false;
  $('aSay').textContent = t;
  clearTimeout(sayT);
  sayT = setTimeout(() => {
    e.hidden = true;
  }, 2200);
}

export function initRibbon() {
  readRibbon();
  $('tPop').onclick = () => {
    stop();
    pop(!popped);
  };
  $('tLens').onclick = () => lens(!lensOn);
  $('tPen').onclick = () => {
    shutWall();
    pen(state.pencil ? '' : 'r');
  };
  $('tRib').onclick = () => {
    unpeek();
    if (state.G && !state.fl) lay();
  };
}
