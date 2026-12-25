/* Переходы по ссылкам внутри альбома */
import { here, at } from '../book/base.js';
import { to } from '../book/fly.js';
import { stop } from './dock.js';
import { note, light } from './notes.js';
import { state } from '../state.js';
import { $, calm } from '../../../base/lib/dom.js';

export function jump(p, n, src) {
  if (!p) return;
  note('');
  light(0);
  const f = src && src.closest('.pg'),
    was = f ? +f.dataset.n : here().slice(-1)[0];
  state.spotN = n || 0;
  if (at(p) === state.s) {
    spot1();
    return;
  }
  state.back = was;
  state.backN = 0;
  to(p);
  if (!state.fl) spot1();
}

export function spot1() {
  // найденная деталь подсвечивается, внизу появляется кнопка возврата
  const b = $('aBack');
  if (++state.backN > 3) state.back = 0;
  if (state.back && at(state.back) !== state.s) {
    b.textContent = 'Вернуться на стр. ' + state.back;
    b.hidden = false;
  } else {
    b.hidden = true;
    if (state.back && at(state.back) === state.s) state.back = 0;
  }
  if (!state.spotN) return;
  const n = state.spotN;
  state.spotN = 0;
  state.G.el
    .querySelectorAll(`.sl .pb[data-no="${n}"]`)
    .forEach(e =>
      e.animate(
        [
          { boxShadow: '0 0 0 0 #ff7a1a00' },
          { boxShadow: '0 0 0 9px #ff7a1a', offset: 0.2 },
          { boxShadow: '0 0 0 9px #ff7a1a', offset: 0.65 },
          { boxShadow: '0 0 0 9px #ff7a1a00' },
        ],
        calm.matches ? 2500 : 1500,
      ),
    );
}

export function initJump() {
  $('aBack').onclick = () => {
    stop();
    const p = state.back;
    state.back = 0;
    $('aBack').hidden = true;
    to(p);
  };
}
