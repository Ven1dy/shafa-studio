/* Размер книги, неподвижные страницы, закладки */
import { single, st, small, slots, leaves, left, right, last, real, shift, here, at, CLR } from './base.js';
import { dropPeek } from './peek.js';
import { drop } from './render.js';
import { put } from './slots.js';
import { done } from '../config.js';
import { lensFill } from '../tools/lens.js';
import { popped, stance, scene3 } from '../model3d.js';
import { ribbon } from '../tools/ribbon.js';
import { state } from '../state.js';
import { $ } from '../../../base/lib/dom.js';
import { Popup } from '../../../three/popup/index.js';

export function layout() {
  // размер страницы под свободное место
  const one = single(),
    W = st.clientWidth - (small() ? 24 : 250),
    foot = parseFloat(getComputedStyle(st).getPropertyValue('--foot')), // место под панель управления, px
    H = small() ? 1e9 : st.clientHeight - foot - 50;
  if (W < 50) return false;
  const n = small() ? 7 : 12,
    fit = Math.min(W / (794 * (one ? 1 : 2)), H / 1123),
    z = state.zoom ? Math.max(1.15, fit * 1.7) : fit,
    pw = Math.max(n * 8, Math.floor((794 * z) / n) * n),
    k = pw / 794,
    ph = Math.round(1123 * k);
  dropPeek(); // листы создаются заново, поднятый угол прежней книги забыт
  drop();
  slots.clear();
  leaves.clear();
  clearTimeout(state.idle);
  const el = document.createElement('div');
  el.className = 'tome' + (one ? ' one' : '');
  el.style.cssText = `width:${pw * (one ? 1 : 2)}px;height:${ph}px`;
  el.innerHTML =
    '<div class="bd l"></div><div class="bd r"></div><div class="ed l"></div><div class="ed r"></div><div class="mk"></div><div class="leafs"></div><div class="sl l"></div><div class="sl r"></div><div class="cs l"></div><div class="cs r"></div><button class="rb" hidden></button>';
  state.G = { one, k, pw, ph, el, for: done[state.doc] };
  st.replaceChildren(el);
  st.classList.toggle('zoom', state.zoom);
  if (popped) {
    el.classList.add('up');
    Popup.attach(st);
  }
  state.hot = 0;
  return true;
}

export function place() {
  // неподвижные части для текущего разворота
  put('l', left(state.s));
  put('r', right(state.s));
  const S = last() || 1,
    q = x => state.G.el.querySelector(x),
    L = real(left(state.s)),
    R = real(right(state.s)),
    th = small() ? 4 : 11;
  stance(shift(state.s), 0);
  if (popped) Popup.ctx(scene3(state.s));
  state.G.el.classList.toggle('shut', !L);
  state.G.el.classList.toggle('shutl', !R);
  q('.bd.l').hidden = q('.ed.l').hidden = !L;
  q('.bd.r').hidden = q('.ed.r').hidden = !R;
  q('.ed.l').style.width = 2 + (th * state.s) / S + 'px';
  q('.ed.r').style.width = 2 + th * (1 - state.s / S) + 'px';
  const P = here();
  $('aNum').value = P.join(' - ');
  $('aAll').textContent = '/ ' + state.pages.length;
  $('aPrev').disabled = state.s === 0;
  $('aNext').disabled = state.s >= last();
  $('aBar').max = last();
  $('aBar').value = state.s;
  $('aBar').style.setProperty('--p', (100 * state.s) / S + '%');
  $('aBar').setAttribute('aria-valuetext', 'Страница ' + P.join(' и '));
  $('aSay').textContent = `Страница ${P.join(' и ')}: ${state.pages[P[P.length - 1] - 1].title}`;
  marks();
  ribbon();
  lensFill();
}

function marks() {
  // закладки: пройденные разделы слева, следующие справа
  const m = state.G.el.querySelector('.mk'),
    sec = [];
  if (state.doc === 'l' || small()) {
    m.replaceChildren();
    return;
  }
  state.pages.forEach((p, i) => {
    if (p.sec && !sec.some(x => x.t === p.sec)) sec.push({ t: p.sec, n: i + 1 });
  });
  const now = state.pages[here().slice(-1)[0] - 1].sec;
  const h = sec
    .map(
      (x, i) =>
        `<button data-go="${x.n}" class="${at(x.n) <= state.s ? 'l' : 'r'}${x.t === now ? ' on' : ''}" style="--c:${CLR[x.t]};top:${3 + i * 13.4}%" title="${x.t}, страница ${x.n}"><span>${x.t}</span></button>`,
    )
    .join('');
  if (m.dataset.h !== h) {
    m.innerHTML = h;
    m.classList.toggle('new', !m.dataset.h);
    m.dataset.h = h;
  }
}
