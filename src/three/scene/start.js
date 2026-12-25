/* Первый запуск сцены */
import { mkDims } from './tools/dims.js';
import { draw } from './render/loop.js';
import { rebuild } from './parts/rebuild.js';
import { bg, ro } from './render/resize.js';
import { apply } from './input/select.js';
import { st } from './render/stage.js';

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
