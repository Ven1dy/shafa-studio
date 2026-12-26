/* Бумажные шаблоны отверстий 1:1: группы отверстий на пласти, привязка к кромке или углу, размещение на А4 */
import { stencils } from './build.js';
import { SIDES } from './frames.js';
import { PAGE, ROW } from './paper.js';

export const Stencil = { build: stencils, PAGE, ROW, SIDES };
