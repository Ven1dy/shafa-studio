/* Нижняя панель альбома */
import { alive } from '../anim/play.js';
import { press, last, st, real, right, left, cl } from '../book/base.js';
import { finish } from '../book/flip.js';
import { go, turn, to } from '../book/fly.js';
import { place } from '../book/layout.js';
import { render } from '../book/render.js';
import { pickDoc } from './keys.js';
import { lens } from './lens.js';
import { popped, flat } from '../model3d.js';
import { rustle } from '../sound.js';
import { state } from '../state.js';
import { mini } from '../wall/fill.js';
import { shutWall } from '../wall/open.js';
import { $, calm } from '../../../base/lib/dom.js';

export function stop() {
  if (!state.auto) return;
  clearInterval(state.auto);
  state.auto = 0;
  press($('aPlay'), false);
}

export function initDock() {
  $('aPlay').onclick = () => {
    if (state.auto) return stop();
    if (!state.G) return;
    press($('aPlay'), true);
    if (state.s >= last()) go(0);
    else turn(1);
    state.auto = setInterval(() => {
      if ($('p-album').hidden || state.s >= last()) return stop();
      if (!document.hidden && !state.fl) turn(1);
    }, 5200);
  };
  $('aPrev').onclick = () => {
    stop();
    turn(-1);
  };
  $('aNext').onclick = () => {
    stop();
    turn(1);
  };
  $('aRe').onclick = () => {
    shutWall();
    finish();
    alive(true);
  };
  $('aSnd').onclick = () => {
    state.snd = !state.snd;
    press($('aSnd'), state.snd);
    rustle(1);
  };
  $('aZoom').onclick = () => {
    if (!state.G) return;
    shutWall();
    stop();
    finish();
    if (popped) flat();
    lens(false);
    state.zoom = !state.zoom;
    press($('aZoom'), state.zoom);
    render();
    if (state.zoom) st.scrollTo((st.scrollWidth - st.clientWidth) / 2, 0);
    if (!calm.matches && state.G)
      state.G.el.animate(
        [
          { opacity: 0.2, scale: state.zoom ? 0.8 : 1.15 },
          { opacity: 1, scale: 1 },
        ],
        { duration: 320, easing: 'ease-out' },
      );
  };
  $('aNum').onchange = e => {
    stop();
    const n = parseInt(e.target.value, 10);
    if (n) to(n);
    if (!state.fl) place();
    e.target.blur();
  };
  $('aNum').onfocus = e => e.target.select();
  $('aBar').oninput = e => {
    stop();
    const i = +e.target.value,
      n = real(right(i)) ? right(i) : left(i),
      p = $('aPeek'),
      r = e.target.getBoundingClientRect();
    e.target.style.setProperty('--p', (100 * i) / (last() || 1) + '%');
    if (p.dataset.n !== '' + n) {
      p.dataset.n = n;
      const b = document.createElement('b');
      b.textContent = `${n}. ${state.pages[n - 1].title}`;
      p.replaceChildren(mini(n, 128), b);
    }
    p.hidden = false;
    p.style.left =
      cl(r.left + 8 + ((r.width - 16) * i) / (last() || 1), 90, innerWidth - 90) -
      $('p-album').getBoundingClientRect().left +
      'px';
  };
  $('aBar').onchange = e => {
    $('aPeek').hidden = true;
    const i = +e.target.value;
    if (i !== state.s) go(i);
  };
  for (const x of ['blur', 'pointerup'])
    $('aBar').addEventListener(x, () => {
      $('aPeek').hidden = true;
    });
  $('aDoc').onclick = e => {
    const d = e.target.dataset.d;
    if (d && d !== state.doc) {
      stop();
      pickDoc(d);
    }
  };
  if (!document.fullscreenEnabled) $('aFull').hidden = true;
  $('aFull').onclick = () => {
    if (document.fullscreenElement) document.exitFullscreen();
    else
      $('p-album')
        .requestFullscreen()
        .catch(() => {
          $('aFull').hidden = true;
        });
  };
}
