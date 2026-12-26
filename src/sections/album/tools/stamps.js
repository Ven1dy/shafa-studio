/* Штампы "Распилено", "Просверлено", "Собрано" */
import { slots } from '../book/base.js';
import { inks } from '../ink/ink.js';
import { lensFill } from './lens.js';
import { state } from '../state.js';
import { grid } from '../wall/fill.js';
import { $, calm } from '../../../base/lib/dom.js';
import { Store } from '../../../base/store/index.js';

/* ---------- штампы: те же отметки, что на вкладках "Раскрой", "Отверстия" и "Анимация" ---------- */
function every(fn) {
  fn($('pages'));
  if (state.G) fn(state.G.el);
  slots.forEach(fn);
  if (state.wallFor) fn(grid);
}

export function stamps() {
  every(r =>
    r.querySelectorAll('[data-k]').forEach(e => {
      const on = Store.has(e.dataset.k);
      if (e.classList.contains('done') === on) return;
      e.classList.toggle('done', on);
      if (e.tagName === 'BUTTON') e.setAttribute('aria-pressed', on);
    }),
  );
  lensFill();
}

export function stamp(k) {
  const on = !Store.has(k);
  Store.set(k, on);
  stamps();
  if (!on || calm.matches) return;
  thud();
  state.G.el.querySelectorAll('.sl .seal').forEach(e => {
    if (e.dataset.k !== k) return;
    e.animate(
      [
        { opacity: 0, transform: 'rotate(-30deg) scale(2.7)' },
        { opacity: 1, transform: 'rotate(-11deg) scale(.93)', offset: 0.55 },
        { opacity: 1, transform: 'rotate(-11deg) scale(1)' },
      ],
      { duration: 360, easing: 'cubic-bezier(.5,0,.6,1)' },
    );
  });
  setTimeout(() => {
    if (state.G && !state.fl)
      state.G.el.animate(
        [{ translate: '0 0' }, { translate: '0 5px' }, { translate: '0 -2px' }, { translate: '0 0' }],
        220,
      );
  }, 190);
}

function thud() {
  if (!state.snd) return;
  try {
    state.ac = state.ac || new (window.AudioContext || webkitAudioContext)();
    const t = state.ac.currentTime + 0.18,
      o = state.ac.createOscillator(),
      g = state.ac.createGain();
    o.frequency.setValueAtTime(130, t);
    o.frequency.exponentialRampToValueAtTime(48, t + 0.13);
    g.gain.setValueAtTime(0.4, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
    o.connect(g).connect(state.ac.destination);
    o.start(t);
    o.stop(t + 0.22);
  } catch (e) {}
}

export function initStamps() {
  Store.on(why => {
    // страницы прежнего проекта удалены, штампы и пометки ставит show()
    if (why === 'mode' || why === 'open') return;
    stamps();
    inks();
  });
}
