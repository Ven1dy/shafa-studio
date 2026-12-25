/* Короткая анимация уже просмотренной страницы */
import { movie } from './movie.js';
import { state } from '../state.js';

/* ---------- быстрые акценты: текст и чертежи уже видны, движение идет поверх, до 0,8 с ---------- */
export function glint(e, n) {
  const P = state.pages[n - 1],
    all = (q, r) => [...(r || e).querySelectorAll(q)],
    A = (el, k, delay, duration, easing) => {
      const a = el.animate(k, { delay, duration, easing: easing || 'cubic-bezier(.2,.7,.2,1)' });
      state.run.push(a);
      return a;
    };
  const box = x => {
      x.style.transformBox = 'fill-box';
      x.style.transformOrigin = 'center';
    },
    warm = l =>
      l.forEach((x, i) =>
        A(
          x,
          [{ backgroundColor: '#ffb765' }, { backgroundColor: '#ffb76500' }],
          Math.min(i * 16, 400),
          340,
          'ease-out',
        ),
      ),
    pop = (l, span) =>
      l.forEach((x, i) => {
        box(x);
        A(
          x,
          [{ transform: 'scale(1)' }, { transform: 'scale(1.9)', offset: 0.35 }, { transform: 'scale(1)' }],
          i * Math.min(30, span / l.length),
          300,
        );
      });
  const near = (l, d) =>
      l.forEach((x, i) =>
        A(x, [{ transform: 'translateX(-9px)' }, { transform: 'none' }], Math.min(i * (d || 14), 300), 260),
      ),
    light = l =>
      l.forEach((x, i) => A(x, [{ filter: 'brightness(1.3)' }, { filter: 'brightness(1)' }], i * 60, 420, 'ease-out'));
  if (P.cover) {
    A(e.querySelector('img'), [{ transform: 'scale(1.06)' }, { transform: 'none' }], 0, 1500);
    return;
  }
  if (P.put) {
    const C = [...e.querySelector('.bk>svg').children].filter(x => /^(path|circle)$/.test(x.tagName)),
      T = 560 / P.cuts;
    for (let i = 0; i < C.length; i += 2) {
      A(
        C[i],
        [
          { stroke: '#ffb020', strokeWidth: '26px' },
          { stroke: '#ff7a1a', strokeWidth: '5px' },
        ],
        (i / 2) * T,
        260,
        'ease-out',
      );
      box(C[i + 1]);
      A(C[i + 1], [{ transform: 'scale(1.8)' }, { transform: 'none' }], (i / 2) * T, 260);
    }
    warm(all('tbody tr'));
    return;
  }
  if (P.sec === 'Детали') {
    all('.bk').forEach((b, i) => {
      all('.loc path', b).forEach(x =>
        A(x, [{ transform: 'translate(0,-300px)' }, { transform: 'none' }], i * 70, 380),
      );
      pop(all('[data-h]', b), 420);
    });
    return;
  }
  if (P.live) {
    light(all('.live>img'));
    all('.live').forEach(x => movie(x));
    return;
  }
  all('.bk svg').forEach((v, i) =>
    all('rect', v).forEach((x, j) =>
      A(x, [{ transform: 'translate(0,-34px)' }, { transform: 'none' }], i * 60 + Math.min(j * 7, 260), 300),
    ),
  );
  light(all('.steps img,.bk>img'));
  near(all('.cont div,li'));
  warm(all('tbody tr'));
  near(all('.lb'), 9);
  near(all('[class^=m-]'), 40);
}
