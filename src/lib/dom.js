/* Доступ к элементам страницы и признак "меньше движения" в настройках системы */
export const $ = id => document.getElementById(id);

export const calm = matchMedia('(prefers-reduced-motion:reduce)');
