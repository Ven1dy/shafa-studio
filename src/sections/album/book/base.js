/* Книга: цвета разделов, номера страниц и разворотов */
import { state } from '../state.js';
import { $ } from '../../../base/lib/dom.js';

/* ---------- книга: развороты, перелистывание, закладки ---------- */
export const st = $('book');

export const cl = (x, a, z) => Math.max(a, Math.min(z, x));
export const ez = x => (x < 0.5 ? 4 * x * x * x : 1 - (2 - 2 * x) ** 3 / 2);

export const CLR = {
  Проект: '#8a6a4f',
  Материалы: '#66686b',
  Раскрой: '#b8142a',
  Детали: '#1f5fa8',
  Фурнитура: '#7a2fa0',
  Сборка: '#0d6f5f',
  Проверка: '#9a5600',
  Бирки: '#66686b',
};

export let seen = { a: new Set(), l: new Set() };
export let slots = new Map();
export let leaves = new Map();
export const small = () => innerWidth <= 760;
export const single = () => state.doc === 'l' || st.clientWidth < 900;
export const right = i => (state.G.one ? i + 1 : 2 * i + 1);
export const left = i => (state.G.one ? 0 : 2 * i);
export const last = () => (state.G.one ? state.pages.length - 1 : Math.floor(state.pages.length / 2));
export const real = n => n > 0 && n <= state.pages.length;
export const at = n => (state.G.one ? n - 1 : Math.floor(n / 2));
export const here = () => [left(state.s), right(state.s)].filter(real);
export const shift = i => (state.G.one ? 0 : i === 0 ? -state.G.pw / 2 : real(right(i)) ? 0 : state.G.pw / 2);

/* ---------- панель управления ---------- */
export const press = (b, on) => b.setAttribute('aria-pressed', on);
