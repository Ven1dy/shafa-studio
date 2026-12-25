/* Вид декора на странице: образцы, чертежи, картинка для примерки */
import { WC } from '../../../core/calc/index.js';
import { Mats } from '../../../view/mats/index.js';
import { sw } from '../links/route.js';
import { unpackM } from './decor-list.js';

/* Стиль образца: у древесных декоров условные полосы вдоль волокна */
export const swatch = d =>
  d.oak
    ? sw('D')
    : `background:${d.grain ? 'repeating-linear-gradient(90deg,#0002 0 1px,#0000 1px 5px,#0001 5px 7px,#0000 7px 12px),' : ''}${d.color}`;

/* Значение для Scene.wear */
export async function decorTint(d) {
  if (d.oak) {
    const i = new Image();
    i.src = TEX.D;
    await i.decode();
    return { img: i, name: 'дуб K537', oak: 1 };
  }
  const v = { color: d.color, name: d.short };
  return d.grain ? { ...v, img: await Mats.woodImage(d.color) } : v;
}

/* Берет декоры из параметра проекта M: свойства материалов и цвета образцов и чертежей */
export function useDecors(M) {
  const o = unpackM(M),
    keys = Object.keys(o);
  WC.swap(o);
  let s = document.getElementById('decorCss');
  if (!s) {
    if (!keys.length) return;
    s = document.createElement('style');
    s.id = 'decorCss';
    document.head.append(s);
  }
  s.textContent = keys.length
    ? `:root,#shop{${keys.map(k => `--${k}:${o[k].color}`).join(';')}}${keys.map(k => `.m-${k}{${swatch(o[k])}}`).join('')}`
    : '';
}
