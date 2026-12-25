/* Подсказки и подсветка деталей */
import { cl, st } from '../book/base.js';
import { dr } from '../book/pointer.js';
import { done } from '../config.js';
import { lensOn } from './lens.js';
import { popped } from '../model3d.js';
import { state } from '../state.js';
import { WC } from '../../../core/calc/index.js';
import { col } from '../../../view/draw/colors.js';
import { $ } from '../../../base/lib/dom.js';
import { f1, esc } from '../../../base/lib/format.js';
import { Popup } from '../../../three/popup/index.js';

const tip = $('aTip');
export const partAt = n => (done.a && done.a.part ? done.a.part[n] : 0);

export function light(n) {
  if (state.hot === n) return;
  state.hot = n;
  if (!state.G) return;
  state.G.el.querySelectorAll('.lit').forEach(e => e.classList.remove('lit'));
  if (n) state.G.el.querySelectorAll(`.sl [data-n="${n}"]:not(.pg)`).forEach(e => e.classList.add('lit'));
  if (Popup) Popup.mark(popped ? n : 0);
}

export function note(html, e) {
  if (!html) {
    tip.hidden = true;
    return;
  }
  if (tip.dataset.h !== html) {
    tip.innerHTML = html;
    tip.dataset.h = html;
  }
  tip.hidden = false;
  const r = $('p-album').getBoundingClientRect(),
    w = tip.offsetWidth,
    h = tip.offsetHeight;
  tip.style.left = cl(e.clientX - r.left + 18, 8, r.width - w - 8) + 'px';
  tip.style.top = cl(e.clientY - r.top - h - 14, 8, r.height - h - 8) + 'px';
}

export function hover(e) {
  // подсказка под указателем: деталь, отверстие или деталь объемной модели
  if (e.pointerType !== 'mouse' || dr || state.fl || state.pencil || lensOn || !state.G) {
    if (!state.fl || state.fl !== state.peek) {
      note('');
      light(0);
    }
    return;
  }
  const r = st.getBoundingClientRect(),
    x = e.clientX - r.left,
    y = e.clientY - r.top;
  let n = 0;
  if (popped && Popup.over(x, y)) {
    const q = Popup.hit(x, y);
    n = q ? q.n : 0;
    st.classList.add('grab');
  } else {
    st.classList.remove('grab');
    const h = e.target.closest && e.target.closest('.sl [data-h]');
    if (h) {
      const v = state.D.b.variants[h.closest('[data-v]').dataset.v],
        q = v.holes[h.dataset.h],
        p = state.D.xy(v, q),
        K = WC.KIND[q.kind];
      light(0);
      note(
        `<b><span class="dot" style="background:${col(q.kind)}"></span>${K.n}</b>Ø${f1(q.d)} x ${q.thru ? 'насквозь' : f1(q.t)}, ${esc(state.D.where(v, q))}<br>X ${f1(p[0])}, Y ${f1(p[1])}`,
        e,
      );
      return;
    }
    const t = e.target.closest && e.target.closest('[data-n]:not(.pg)');
    if (t) n = +t.dataset.n;
  }
  light(n);
  if (!n) return note('');
  const w = state.D.b.rows[n - 1],
    p = partAt(n);
  note(
    `<b>№${n} ${esc(w.name)}</b>${f1(w.L)} x ${f1(w.W)} мм, ${w.qty} шт.<br>${esc(WC.MAT[w.mat].short)}${p ? `<br><i>Нажать: отверстия, стр. ${p}</i>` : ''}`,
    e,
  );
}
