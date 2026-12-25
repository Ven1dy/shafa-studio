/* Шторка сравнения декоров */
import { $ } from '../../../base/lib/dom.js';
import { draw } from '../render/loop.js';
import { st } from '../render/stage.js';
import { state } from '../state.js';

const CM = $('cmp');

export function cmpUI() {
  CM.hidden = !state.split;
  if (!state.split) return;
  CM.classList.toggle('auto', !!state.split.auto);
  CM.style.left = state.split.x * 100 + '%';
  CM.querySelector('button').setAttribute('aria-valuenow', Math.round(state.split.x * 100));
}

const cmpTo = v => {
  if (state.split && !state.split.auto) {
    state.split.x = Math.max(0.03, Math.min(0.97, v));
    cmpUI();
    draw();
  }
};

export function initCompare() {
  CM.addEventListener('pointerdown', e => {
    CM.setPointerCapture(e.pointerId);
    e.preventDefault();
  });
  CM.addEventListener('pointermove', e => {
    if (CM.hasPointerCapture(e.pointerId)) {
      const r = st.getBoundingClientRect();
      cmpTo((e.clientX - r.left) / r.width);
    }
  });
  CM.addEventListener('keydown', e => {
    const d = { ArrowLeft: -0.03, ArrowRight: 0.03 }[e.key];
    if (d) {
      cmpTo(state.split.x + d);
      e.preventDefault();
      e.stopPropagation();
    }
  });
}
