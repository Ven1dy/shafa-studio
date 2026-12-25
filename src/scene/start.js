/* Первый запуск сцены */
import { mkDims } from './dims.js';
import { draw } from './loop.js';
import { rebuild } from './rebuild.js';
import { bg, ro } from './resize.js';
import { apply } from './select.js';
import { st } from './stage.js';

export function initStart() {
  rebuild();
  bg();
  ro.observe(st);
  if (document.fonts)
    document.fonts.ready.then(() => {
      mkDims();
      apply();
      draw();
    });
}
