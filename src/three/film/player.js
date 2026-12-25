/* Вывод кадра и подписей */
import { drillText, drillFrame } from './flat/flat-drill.js';
import { cutText, cutFrame, cap } from './flat/flat.js';
import { make3d } from './stage/make3d.js';
import { state } from './state.js';
import { STEPS } from './steps.js';
import { segAt, can, rng } from './timeline.js';
import { $, calm } from '../../base/lib/dom.js';

let bigWas = '';

function big(a) {
  const e = $('fbig'),
    [x, y, n, k] = a,
    o = e.lastElementChild,
    d = e.firstElementChild;
  if (bigWas !== x) {
    bigWas = x;
    d.children[0].textContent = x;
    if (!calm.matches && state.playing)
      d.animate(
        [
          { opacity: 0, translate: '0 18px' },
          { opacity: 1, translate: '0 0' },
        ],
        { duration: 600, easing: 'cubic-bezier(.2,.8,.2,1)' },
      );
  }
  if (d.children[1].textContent !== y) d.children[1].textContent = y;
  o.hidden = n === undefined;
  if (n !== undefined) {
    o.firstChild.textContent = n;
    o.lastChild.textContent = k;
  }
}

export function render() {
  if (!state.visible || !state.segs.length) return;
  const g = segAt(state.time),
    u = Math.max(0, Math.min(1, (state.time - g.t0) / g.dur)),
    m = g.ph === 3,
    d3 = g.ph > 1 || (!state.flat && can());
  if (d3 && state.A === null) state.A = make3d() || false;
  const v3 = d3 && state.A;
  $('fstage').classList.toggle('dark', !!v3 && g.ph !== 2);
  $('fsvg').hidden = d3;
  $('f3d').hidden = !v3;
  $('fcap').hidden = m;
  $('fbig').hidden = !m;
  $('fFlat').hidden = g.ph > 1 || !can();
  $('fSnd').hidden = !m || !window.OfflineAudioContext;
  $('fStart').hidden = !m || state.playing || (state.time > state.det + 0.1 && state.time < state.total - 0.1);
  if (state.A && !state.A.on && d3) {
    state.A.on = 1;
    state.A.start();
    return;
  }
  if (g.ph === 0) {
    if (v3) {
      cutText(g, u);
      state.A.cut(g, u);
    } else cutFrame(g, u);
  } else if (g.ph === 1) {
    if (v3) {
      drillText(g);
      state.A.drill(g, u);
    } else drillFrame(g, u);
  } else if (m) big(state.A.movie(state.time - state.det));
  else {
    if (state.A) state.A.frame(g.i, u);
    cap(`${g.i + 1}. ${STEPS[g.i].t}`, state.A ? STEPS[g.i].s : STEPS[g.i].s + ' (3D в этом браузере недоступно)');
  }
  const [r0, r1] = rng();
  $('fBar').value = ((state.time - r0) / (r1 - r0)) * 1000;
  if (state.chWas !== g.ch) {
    state.chWas = g.ch;
    const same = state.chaps.filter(c => c.ph === g.ph);
    $('fPos').textContent =
      `${['Лист', 'Деталь', 'Шаг', 'Сцена'][g.ph]} ${same.indexOf(state.chaps[g.ch]) + 1} из ${same.length}`;
    state.onCh(g.ch);
  }
}
