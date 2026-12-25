/* Нижняя панель альбома */
import { alive } from '../anim/play.js';
import { press, last, st } from '../book/base.js';
import { finish } from '../book/flip.js';
import { go, turn } from '../book/fly.js';
import { render } from '../book/render.js';
import { enterPage, selectNumber, showPeek, seekPage, hidePeek } from './dock-bar.js';
import { pickDoc } from './keys.js';
import { lens } from './lens.js';
import { popped, flat } from '../model3d.js';
import { rustle } from '../sound.js';
import { state } from '../state.js';
import { shutWall } from '../wall/open.js';
import { $, calm } from '../../../base/lib/dom.js';

export function stop() {
  if (!state.auto) return;
  clearInterval(state.auto);
  state.auto = 0;
  press($('aPlay'), false);
}

/* Автоматический показ: разворот каждые 5,2 с, с последнего разворота - сначала */
function togglePlay() {
  if (state.auto) return stop();
  if (!state.G) return;
  press($('aPlay'), true);
  if (state.s >= last()) go(0);
  else turn(1);
  state.auto = setInterval(() => {
    if ($('p-album').hidden || state.s >= last()) return stop();
    if (!document.hidden && !state.fl) turn(1);
  }, 5200);
}

function turnBack() {
  stop();
  turn(-1);
}

function turnForward() {
  stop();
  turn(1);
}

function replay() {
  shutWall();
  finish();
  alive(true);
}

function toggleSound() {
  state.snd = !state.snd;
  press($('aSnd'), state.snd);
  rustle(1);
}

function toggleZoom() {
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
}

function chooseDocument(e) {
  const d = e.target.dataset.d;
  if (d && d !== state.doc) {
    stop();
    pickDoc(d);
  }
}

function toggleFullscreen() {
  if (document.fullscreenElement) document.exitFullscreen();
  else
    $('p-album')
      .requestFullscreen()
      .catch(() => {
        $('aFull').hidden = true;
      });
}

export function initDock() {
  $('aPlay').onclick = togglePlay;
  $('aPrev').onclick = turnBack;
  $('aNext').onclick = turnForward;
  $('aRe').onclick = replay;
  $('aSnd').onclick = toggleSound;
  $('aZoom').onclick = toggleZoom;
  $('aNum').onchange = enterPage;
  $('aNum').onfocus = selectNumber;
  $('aBar').oninput = showPeek;
  $('aBar').onchange = seekPage;
  for (const x of ['blur', 'pointerup']) $('aBar').addEventListener(x, hidePeek);
  $('aDoc').onclick = chooseDocument;
  if (!document.fullscreenEnabled) $('aFull').hidden = true;
  $('aFull').onclick = toggleFullscreen;
}
