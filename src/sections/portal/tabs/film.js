/* Раздел "Анимация" */
import { Film } from '../../../three/film/index.js';
import { $ } from '../../../base/lib/dom.js';
import { esc } from '../../../base/lib/format.js';
import { chapKey } from '../marks.js';
import { go } from '../links/route.js';
import { Store } from '../../../base/store/index.js';

const rate = () =>
  document.querySelectorAll('#speeds button').forEach(q => q.setAttribute('aria-pressed', +q.dataset.x === Film.rate));

let stepPh = -1;

export function steps() {
  let k = 0;
  $('fsteps').innerHTML = Film.chaps
    .map((c, i) => {
      if (c.ph !== Math.max(0, stepPh)) return '';
      if (c.ph === 3) return `<button data-c="${i}"><b>${++k}</b><span>${esc(c.t)}</span></button>`;
      const q = chapKey(i),
        on = Store.has(q);
      return `<div class="st"><button data-c="${i}"><b>${c.v ? c.v.key : ++k}</b><span>${esc(c.v ? c.t.replace(/^№\S+ /, '') : c.t)}</span></button><button class="ck" data-k="${q}" aria-pressed="${on}" aria-label="${esc(c.t)}: сделано"></button></div>`;
    })
    .join('');
  const j = Film.chaps.findIndex((c, i) => Film.cur === i);
  document.querySelectorAll('#fsteps [data-c]').forEach(q => q.setAttribute('aria-pressed', +q.dataset.c === j));
}

export function initFilm() {
  /* ---------- анимация ---------- */
  const PH = [
    ['Фильм', 3],
    ['Резка', 0],
    ['Сверление', 1],
    ['Сборка', 2],
  ].filter(p => p[1] < 3 || Film.ready);
  $('phases').innerHTML = PH.map(([p, i]) => `<button data-p="${i}">${p}</button>`).join('');
  $('speeds').innerHTML = [1, 2, 4, 8].map(s => `<button data-x="${s}">x${s}</button>`).join('');
  $('phases').onclick = e => {
    const p = e.target.dataset.p;
    if (p) {
      Film.chap(Film.chaps.findIndex(c => c.ph === +p));
    }
  };
  $('speeds').onclick = e => {
    const x = e.target.dataset.x;
    if (x) {
      Film.speed(+x);
      rate();
    }
  };
  $('fStart').onclick = () => Film.play(true);
  $('toFilm').onclick = () => {
    const i = Film.chaps.findIndex(c => c.ph === 3);
    go('film');
    if (i >= 0) Film.chap(i);
    Film.play(true);
  };
  $('fFlat').onclick = e => {
    const on = e.currentTarget.getAttribute('aria-pressed') !== 'true';
    e.currentTarget.setAttribute('aria-pressed', on);
    Film.flat(on);
  };
  $('fSnd').onclick = async e => {
    const x = e.currentTarget,
      on = x.getAttribute('aria-pressed') !== 'true';
    x.setAttribute('aria-pressed', on);
    x.setAttribute('aria-busy', on);
    try {
      await Film.sound(on);
    } catch (y) {
      x.setAttribute('aria-pressed', false);
    }
    x.removeAttribute('aria-busy');
  };
  if (!document.fullscreenEnabled) $('fFull').hidden = true;
  $('fFull').onclick = () => {
    if (document.fullscreenElement) document.exitFullscreen();
    else
      $('p-film')
        .querySelector('.work')
        .requestFullscreen()
        .catch(() => {
          $('fFull').hidden = true;
        });
  };
  addEventListener('keydown', e => {
    if (
      $('p-film').hidden ||
      document.querySelector('dialog[open]') ||
      e.ctrlKey ||
      e.metaKey ||
      e.altKey ||
      /^(INPUT|TEXTAREA|SELECT|BUTTON|A)$/.test(e.target.tagName)
    )
      return;
    if (e.code === 'Space') Film.play(!Film.playing);
    else if (e.code === 'ArrowRight') Film.step(1);
    else if (e.code === 'ArrowLeft') Film.step(-1);
    else if (e.code === 'KeyF') $('fFull').click();
    else return;
    e.preventDefault();
  });
  $('fPlay').onclick = () => Film.play(!Film.playing);
  $('fPrev').onclick = () => Film.step(-1);
  $('fNext').onclick = () => Film.step(1);
  $('fBar').oninput = e => {
    Film.play(false);
    const [a, z] = Film.range;
    Film.seek(a + (e.target.value / 1000) * (z - a));
  };
  $('fsteps').onclick = e => {
    const y = e.target.closest('[data-k]');
    if (y) {
      Store.set(y.dataset.k, !Store.has(y.dataset.k));
      return;
    }
    const x = e.target.closest('[data-c]');
    if (x) {
      Film.chap(+x.dataset.c);
      Film.play(true);
    }
  };
  Film.on(i => {
    const c = Film.chaps[i];
    document.querySelectorAll('#phases button').forEach(q => q.setAttribute('aria-pressed', +q.dataset.p === c.ph));
    if (stepPh !== c.ph) {
      stepPh = c.ph;
      steps();
      rate();
    }
    document.querySelectorAll('#fsteps [data-c]').forEach(q => {
      const on = +q.dataset.c === i;
      q.setAttribute('aria-pressed', on);
      if (on && innerWidth > 760) q.scrollIntoView({ block: 'nearest' });
    });
  });
}
