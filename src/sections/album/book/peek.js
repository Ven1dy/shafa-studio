/* Приподнятый угол страницы */
import { st, at, last, right, left, leaves } from './base.js';
import { begin, pose, end } from './flip.js';
import { to } from './fly.js';
import { stop } from '../tools/dock.js';
import { lensOn } from '../tools/lens.js';
import { popped } from '../model3d.js';
import { rib } from '../tools/ribbon.js';
import { stamp } from '../tools/stamps.js';
import { state } from '../state.js';
import { calm } from '../../../base/lib/dom.js';

const LIFT = 0.055, // высота угла, доля полного поворота листа
  DWELL = 70, // мс: если указатель пролетел мимо, угол не поднимается
  EASE = 45; // мс: постоянная времени подъема и опускания

let timer = 0,
  side = null; // какой угол ждет подъема: true - правый, false - левый

const cancel = () => {
  clearTimeout(timer);
  side = null;
};

const allowed = f =>
  !(
    state.fl ||
    state.zoom ||
    popped ||
    state.pencil ||
    lensOn ||
    calm.matches ||
    (f ? state.s >= last() : state.s <= 0)
  ) && leaves.has(f ? right(state.s) + '-' + left(state.s + 1) : right(state.s - 1) + '-' + left(state.s));

/* Ведет угол к высоте F.aim с любого текущего положения, поэтому смена направления не дает скачка */
function drive(F) {
  cancelAnimationFrame(F.raf);
  let was = performance.now();
  const tick = now => {
    if (state.peek !== F || state.fl !== F) return;
    const k = 1 - Math.exp(-Math.min(50, Math.max(0, now - was)) / EASE),
      q = F.q + (F.aim - F.q) * k,
      done = Math.abs(F.aim - q) < 0.0008;
    was = now;
    pose(F, [done ? F.aim : q]);
    if (!done) F.raf = requestAnimationFrame(tick);
    else if (!F.aim) unpeek();
  };
  F.raf = requestAnimationFrame(tick);
}

function raise(f) {
  side = null;
  if (!state.G || !allowed(f)) return;
  const F = begin(f ? state.s + 1 : state.s - 1, true);
  F.base = LIFT; // до этой высоты движется только лист, книга стоит
  F.aim = LIFT;
  state.G.el.classList.remove('go');
  state.peek = F;
  drive(F);
}

/* Край листа приподнимается под указателем */
export function lift(f) {
  const F = state.peek;
  if (F && state.fl === F) {
    if (F.f !== f) settle();
    else if (!F.aim) {
      F.aim = LIFT;
      drive(F);
    }
    return;
  }
  state.peek = null;
  if (side === f || !allowed(f)) return;
  cancel();
  side = f;
  timer = setTimeout(raise, DWELL, f);
}

/* Указатель ушел: угол плавно опускается */
export function settle() {
  cancel();
  const F = state.peek;
  if (!F || !F.aim) return;
  F.aim = 0;
  drive(F);
}

/* Книга снята: угол не ждет подъема, поднятый лист забыт без возврата на место */
export function dropPeek() {
  cancel();
  state.peek = null;
}

/* Угол опускается сразу, перед другим действием */
export function unpeek() {
  cancel();
  if (!state.peek) return;
  const F = state.peek;
  state.peek = null;
  if (state.fl === F) {
    cancelAnimationFrame(F.raf);
    end(F, false);
  }
}

/* Поднятый лист отдается перелистыванию с текущего положения. null, если поднят другой угол */
export function takePeek(f) {
  const F = state.peek;
  if (!F || state.fl !== F || F.f !== f) return null;
  cancel();
  cancelAnimationFrame(F.raf);
  state.peek = null;
  state.G.el.classList.add('go');
  return F;
}

export function initBookPeek() {
  st.addEventListener('click', e => {
    const b = e.target.closest('.mk [data-go]');
    if (b) {
      stop();
      to(+b.dataset.go);
      return;
    }
    const k = e.target.closest('.mkb');
    if (k) {
      if (!state.pencil) stamp(k.dataset.k);
      return;
    }
    if (e.target.closest('.rb')) {
      stop();
      if (at(rib) !== state.s) to(rib);
    }
  });
}
