/* Анимация страницы при первом показе */
import { glint } from './glint.js';
import { movie } from './movie.js';
import { playSheet, playParts, playRest } from './play-parts.js';
import { here, seen } from '../book/base.js';
import { slot } from '../book/slots.js';
import { state } from '../state.js';
import { calm, $ } from '../../../base/lib/dom.js';

/* ---------- полная анимация страницы, по кнопке повтора ---------- */
export function halt() {
  state.run.forEach(a => {
    try {
      a.finish();
    } catch (e) {}
  });
  state.run = [];
}

export function alive(again) {
  // содержимое страниц разворота появляется при первом просмотре
  if (!state.G || calm.matches || $('p-album').hidden) return;
  if (again) halt();
  here().forEach(n => {
    const e = slot(n);
    if (seen[state.doc].has(n) && !again) return;
    seen[state.doc].add(n);
    if (again) {
      const a = state.run.length;
      play(e, n);
      state.run.slice(a).forEach(x => {
        x.playbackRate = 1.5;
      });
    } else glint(e, n);
  });
}

/* Анимация записывается в state.run: halt() завершает все начатые. До своей задержки элемент стоит в первом кадре */
function A(el, k, delay, duration, easing) {
  const a = el.animate(k, { delay, duration, easing: easing || 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards' });
  state.run.push(a);
  return a;
}

/* Элементы появляются по очереди: d - задержка первого, gap - шаг, мс. После 40-го элемента задержка не растет */
function show(l, d, gap, k) {
  l.forEach((x, i) =>
    A(
      x,
      k || [
        { opacity: 0, transform: 'translateX(-14px)' },
        { opacity: 1, transform: 'none' },
      ],
      d + Math.min(i, 40) * gap,
      420,
    ),
  );
}

/* Картинка открывается слева направо, d - задержка в мс */
function wipe(x, d) {
  return A(
    x,
    [
      { clipPath: 'inset(0 100% 0 0)', opacity: 0.4 },
      { clipPath: 'inset(0 0 0 0)', opacity: 1 },
    ],
    d,
    800,
  );
}

function play(e, n) {
  const P = state.pages[n - 1],
    all = (q, r) => [...(r || e).querySelectorAll(q)],
    up = [
      { opacity: 0, transform: 'translateY(26px)' },
      { opacity: 1, transform: 'none' },
    ],
    pop = [
      { opacity: 0, transform: 'scale(0)' },
      { opacity: 1, transform: 'scale(1.5)', offset: 0.6 },
      { opacity: 1, transform: 'none' },
    ];
  if (P.cover) {
    A(e.querySelector('img'), [{ transform: 'scale(1.09)' }, { transform: 'none' }], 0, 2600);
    show(all('.ct>*'), 350, 160, up);
    show(all('.bandm>div'), 650, 120, up);
    return;
  }
  if (P.put) {
    playSheet({ e, P, all, A, show, pop });
    return;
  }
  if (P.sec === 'Детали') {
    playParts(all, A, show, pop);
    return;
  }
  if (P.live) {
    all('.live').forEach((x, i) => {
      wipe(x.querySelector('img'), i * 260);
      movie(x);
    });
    return;
  }
  playRest({ all, A, show, wipe, up });
}
