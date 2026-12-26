/* Управление прогулкой: клавиши, взгляд, джойстик */
import { $ } from '../../../base/lib/dom.js';
import { draw } from '../render/loop.js';
import { cv } from '../input/pointer.js';
import { st } from '../render/stage.js';
import { state } from '../state.js';
import { tool } from './tools.js';
import { keys, WK, eyes } from './walk.js';

let lk = null;
const SK = $('stick');
const nub = SK.firstElementChild;

const skTo = (x, y) => {
  if (state.walk) {
    state.walk.jx = x;
    state.walk.jy = y;
  }
  nub.style.translate = `${x * 34}px ${y * 34}px`;
  draw();
};

const skMove = e => {
  if (!SK.hasPointerCapture(e.pointerId)) return;
  const r = SK.getBoundingClientRect(),
    x = (e.clientX - r.left - r.width / 2) / 44,
    y = (e.clientY - r.top - r.height / 2) / 44,
    n = Math.max(1, Math.hypot(x, y));
  skTo(x / n, y / n);
};

// ползунку нужны только стрелки, буквы управляют ходьбой
const letter = e => e.target.type === 'range' && !/^Arrow/.test(e.code);

export function initWalkInput() {
  addEventListener(
    'keydown',
    e => {
      if (
        !state.walk ||
        $('p-model').hidden ||
        e.ctrlKey ||
        e.metaKey ||
        e.altKey ||
        (/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) && e.target.type !== 'checkbox' && !letter(e)) ||
        document.querySelector('dialog[open]')
      )
        return;
      if (e.key === 'Shift') keys.shift = 1;
      const k = WK[e.code];
      if (k) {
        keys[k] = 1;
        draw();
        e.preventDefault();
        e.stopImmediatePropagation();
      } else if (e.code === 'Escape') {
        tool('walk', false);
        e.stopImmediatePropagation();
      }
    },
    true,
  );
  addEventListener(
    'keyup',
    e => {
      if (e.key === 'Shift') keys.shift = 0;
      const k = WK[e.code];
      if (k) keys[k] = 0;
    },
    true,
  );
  addEventListener('blur', () => {
    for (const k in keys) keys[k] = 0;
  });
  cv.addEventListener('pointerdown', e => {
    if (state.walk) {
      lk = [e.clientX, e.clientY, e.pointerId];
      cv.setPointerCapture(e.pointerId);
    }
  });
  cv.addEventListener('pointermove', e => {
    if (!state.walk || !lk || lk[2] !== e.pointerId) return;
    const k = 1.15 / st.clientHeight;
    state.walk.yaw += (e.clientX - lk[0]) * k;
    state.walk.pit = Math.max(-1.25, Math.min(1.25, state.walk.pit + (e.clientY - lk[1]) * k));
    lk = [e.clientX, e.clientY, e.pointerId];
    draw();
  });
  for (const t of ['pointerup', 'pointercancel']) cv.addEventListener(t, () => (lk = null));
  SK.addEventListener('pointerdown', e => {
    SK.setPointerCapture(e.pointerId);
    e.preventDefault();
    skMove(e);
  });
  SK.addEventListener('pointermove', skMove);
  for (const t of ['pointerup', 'pointercancel']) SK.addEventListener(t, () => skTo(0, 0));
  $('walkbar').onclick = e => {
    const v = +e.target.dataset.eye;
    if (v && state.walk) {
      state.walk.eye = v;
      eyes();
      draw();
    } else if (e.target.dataset.out) tool('walk', false);
  };
}
