/* Модель гардероба: единый источник размеров для 3D, деталировки и раскроя. Оси: x вдоль фасада (0 - левая стена), y вверх от пола, d вглубь ниши (0 - лицо фасадов, минус - в комнату). Все в мм, размеры готовые, с кромкой */
import { r1 } from '../../base/lib/format.js';
import { build } from './build.js';
import { edges } from './edges.js';
import { T, MAT, EDGE, DEF, SH0 } from './materials.js';

export const WM = { T, MAT, EDGE, DEF, SH0, build, edges, r1 };
