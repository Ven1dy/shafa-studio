/* Модель над книгой */
import { real, left, right, st, cl, press, ez, shift } from './book/base.js';
import { finish } from './book/flip.js';
import { unpeek } from './book/peek.js';
import { pen } from './ink/draw.js';
import { lens } from './tools/lens.js';
import { say } from './tools/ribbon.js';
import { state } from './state.js';
import { shutWall } from './wall/open.js';
import { $, calm } from '../../base/lib/dom.js';
import { Popup } from '../../three/popup/index.js';

export let popped = false;
export let popRaf = 0;

export function stance(x, h, fold) {
  // положение книги: x сдвиг, h высота листа при повороте 0..1, fold доля складывания модели
  const y = state.tl * state.G.ph * (state.G.one ? 0.1 : 0.19),
    e = state.G.el;
  e.style.transform =
    !state.tl && !h
      ? `translateX(${x}px)`
      : `translate(${x.toFixed(2)}px,${y.toFixed(1)}px) perspective(2600px) rotateX(${(state.tl * state.tilt * 57.2958 + h * 5 * (1 - state.tl)).toFixed(2)}deg) scale(${(1 - h * 0.025 * (1 - state.tl)).toFixed(4)})`;
  if (!state.tl || !Popup.live) return;
  state.G.at = state.G.at || { x: e.offsetLeft + e.offsetWidth / 2, y: e.offsetTop + e.offsetHeight / 2 };
  const L = real(left(state.s)),
    R = real(right(state.s)),
    two = state.G.one || (L && R);
  Popup.pose({
    w: st.clientWidth,
    h: st.clientHeight,
    cx: state.G.at.x + x,
    cy: state.G.at.y + y,
    s: Math.min((state.G.ph * 0.6) / state.D.b.p.H, (state.G.pw * (state.G.one ? 0.56 : 0.66)) / state.D.b.W),
    th: state.tl * state.tilt,
    rise: state.tl * (1 - (fold || 0)),
    fade: cl(state.tl * 3, 0, 1),
    fw: state.G.pw * (state.G.one || !two ? 1 : 2),
    fh: state.G.ph,
    fx: two ? 0 : L ? -state.G.pw / 2 : state.G.pw / 2,
  });
}

export function scene3(i) {
  // что показывает модель на развороте i
  const P = [left(i), right(i)].filter(real).map(n => state.pages[n - 1]),
    ids = P.filter(p => p.ids).flatMap(p => p.ids),
    sp = P.filter(p => p.steps);
  if (ids.length) return { ids: new Set(ids) };
  if (sp.length) return { from: Math.min(...sp.map(p => p.steps[0])), step: Math.max(...sp.map(p => p.steps[1])) };
  if (P.some(p => p.clip)) return { clip: P.find(p => p.clip).clip };
  return { open: P.some(p => p.live || p.sec === 'Фурнитура') };
}

export function pop(on) {
  if (on === popped || !state.G || state.doc !== 'a') return;
  finish();
  unpeek();
  if (on) {
    shutWall();
    pen(false);
    lens(false);
    if (state.zoom) $('aZoom').click();
    if (!Popup.open(st, state.D.b)) {
      say('3D в этом браузере недоступно');
      return;
    }
    state.tilt = 0.98;
    Popup.ctx(scene3(state.s));
    state.G.el.classList.add('up');
  }
  popped = on;
  press($('tPop'), on);
  st.classList.toggle('popped', on);
  cancelAnimationFrame(popRaf);
  const a = state.tl,
    t0 = performance.now(),
    T = calm.matches ? 1 : on ? 1150 : 480;
  const step = now => {
    const u = cl((now - t0) / T, 0, 1);
    state.tl = on ? a + (1 - a) * (1 - (1 - u) ** 3) : a * (1 - ez(u));
    if (!state.fl) stance(shift(state.s), 0);
    if (u < 1) popRaf = requestAnimationFrame(step);
    else if (!on) {
      state.tl = 0;
      Popup.close();
      if (state.G) {
        state.G.el.classList.remove('up');
        if (!state.fl) stance(shift(state.s), 0);
      }
    }
  };
  popRaf = requestAnimationFrame(step);
}

export function flat() {
  cancelAnimationFrame(popRaf);
  popped = false;
  state.tl = 0;
  if (Popup) Popup.close();
  press($('tPop'), false);
  st.classList.remove('popped');
}
