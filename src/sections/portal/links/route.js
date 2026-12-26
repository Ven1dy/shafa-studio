/* Переход между разделами */
import { Album } from '../../album/index.js';
import { MK } from '../../../core/calc/constants.js';
import { Film } from '../../../three/film/index.js';
import { $ } from '../../../base/lib/dom.js';
import { Link } from '../../../base/link/index.js';
import { PAGES, TABS } from '../base.js';
import { showCatalog } from '../catalog/page.js';
import { compare } from '../compare/view.js';
import { notice } from './guest.js';
import { follow } from './follow.js';
import { progress } from '../marks.js';
import { showProjects } from '../projects/page.js';

export function route() {
  const raw = location.hash.slice(1),
    ln = Link.parse(raw);
  if (ln) {
    follow(ln);
    return;
  }
  notice(''); // сообщение о ссылке относится к прежнему месту
  // адрес без раздела открывает список проектов
  const t = raw === 'labels' ? 'album' : !raw ? 'projects' : [...TABS, ...PAGES].includes(raw) ? raw : 'model';
  for (const x of [...TABS, ...PAGES]) $('p-' + x).hidden = x !== t;
  document.body.classList.toggle('lobby', PAGES.includes(t));
  document.querySelectorAll('#nav a').forEach(a => {
    const on = a.hash === '#' + t;
    on ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current');
    if (on) a.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  });
  Film.show(t === 'film');
  if (raw === 'labels') Album.doc('l');
  else if (t === 'album') Album.show();
  if (t === 'spec') progress();
  if (t === 'buy') compare();
  if (t === 'projects') showProjects();
  if (t === 'prices') showCatalog();
}

export const go = t => {
  if (location.hash === '#' + t) route();
  else location.hash = t;
  scrollTo(0, 0);
};

/* Переход в раздел t и действие f в нем. Раздел становится видимым в обработчике hashchange, до этого
   у его элементов нет размера: scrollIntoView и focus не выполняются */
export const goThen = (t, f) => {
  go(t);
  if ($('p-' + t).hidden) addEventListener('hashchange', f, { once: true });
  else f();
};

/* Открывает 3D-модель и вызывает run. При первом показе раздела сцена получает размер в конце кадра и ставит свой ракурс,
   поэтому run выполняется после этого */
export function inModel(run) {
  const wait = () => requestAnimationFrame($('p-model').hidden ? wait : () => requestAnimationFrame(run));
  go('model');
  wait();
}

const PAINT = { F: '#ecddc8', B: '#707070', H: '#7a7a7a' };
export const sw = k => `background:${k === 'D' ? `url(${TEX.D}) center/cover` : PAINT[k]}`;

export function initRoute() {
  document.head.insertAdjacentHTML('beforeend', `<style>${MK.map(k => `.m-${k}{${sw(k)}}`).join('')}</style>`);
  addEventListener('hashchange', () => {
    for (const id of ['pc', 'bs', 'drill', 'st10']) if ($(id).open) $(id).close();
    route();
  });
}
