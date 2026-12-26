/* Клавиши, полный экран, выбор документа */
import { press, last } from '../book/base.js';
import { finish } from '../book/flip.js';
import { closeBook } from '../book/render.js';
import { turn, go } from '../book/fly.js';
import { stop } from './dock.js';
import { pen } from '../ink/draw.js';
import { lens } from './lens.js';
import { flat, popped, pop } from '../model3d.js';
import { show } from '../show.js';
import { state } from '../state.js';
import { wall } from '../wall/fill.js';
import { shutWall } from '../wall/open.js';
import { $ } from '../../../base/lib/dom.js';

let qt = 0;

const wake = () => {
  $('p-album').classList.remove('quiet');
  clearTimeout(qt);
  if (document.fullscreenElement === $('p-album'))
    qt = setTimeout(() => {
      if (wall.hidden && !$('aDock').contains(document.activeElement)) $('p-album').classList.add('quiet');
    }, 2600);
};

/* Открывает документ d с первой страницы, без показа */
export function openDoc(d) {
  stop(); // автопоказ считает развороты прежнего документа
  finish();
  flat();
  pen(false);
  lens(false);
  state.back = 0;
  state.trail = [];
  $('kUndo').disabled = true;
  $('aBack').hidden = true;
  $('tPop').disabled = d !== 'a';
  state.doc = d;
  state.s = 0;
  state.want = 0; // номер страницы относился к прежнему документу
  closeBook();
  state.born = false;
  wall.hidden = true;
  document.querySelectorAll('#aDoc button').forEach(q => press(q, q.dataset.d === d));
}

export function pickDoc(d) {
  openDoc(d);
  return show();
}

export function initKeys() {
  for (const x of ['pointermove', 'pointerdown', 'keydown']) $('p-album').addEventListener(x, wake);
  document.addEventListener('fullscreenchange', () => {
    if (document.activeElement) document.activeElement.blur();
    wake();
  });
  $('aPrint').onclick = () => print();
  if (window.claude) $('aPrint').hidden = true; // на claude.ai печать из страницы запрещена
  addEventListener('keydown', e => {
    if ($('p-album').hidden || !state.G || document.querySelector('dialog[open]') || e.ctrlKey || e.metaKey || e.altKey)
      return;
    if (!wall.hidden) {
      if (e.key === 'Escape') {
        e.preventDefault();
        shutWall();
      }
      return;
    }
    if (e.target.tagName === 'INPUT') return;
    const k = { ArrowRight: 1, PageDown: 1, ArrowLeft: -1, PageUp: -1 }[e.key];
    if (k) turn(k);
    else if (e.key === 'Home') go(0);
    else if (e.key === 'End') go(last());
    else if (e.code === 'KeyM') {
      $('tPop').click();
      return;
    } else if (e.code === 'KeyL') {
      $('tLens').click();
      return;
    } else if (e.code === 'KeyP') {
      $('tPen').click();
      return;
    } else if (e.code === 'KeyB') {
      $('tRib').click();
      return;
    } else if (e.key === 'Escape') {
      if (popped) pop(false);
      pen(false);
      lens(false);
      return;
    } else return;
    stop();
    e.preventDefault();
  });
}
