/* Расчет проекта: детали, отверстия, раскрой, итоги */
import { boxes } from './boxes.js';
import { build } from './build.js';
import { MAT, MK, HINGE, RUN, KERF, TRIM } from './constants.js';
import { json, DEEP } from './json.js';
import { KIND } from './kinds.js';
import { need, nest, nestFirst } from './nest.js';
import { fewer } from './nest-move.js';
import { spares } from './spare.js';
import { SHELF } from './shelf.js';
import { HOME, HOME_EDGE, TONED, swap, tooBig } from './swap.js';
import { totals, staples } from './totals.js';
import { r1 } from '../../base/lib/format.js';
import { WM } from '../model/index.js';

export const WC = {
  build,
  boxes,
  json,
  DEEP,
  SHELF,
  SH0: WM.SH0,
  MIX: WM.MIX,
  LOW: WM.LOW,
  need,
  nest,
  nestFirst,
  fewer,
  spares,
  totals,
  staples,
  MAT,
  HOME,
  HOME_EDGE,
  TONED,
  swap,
  tooBig,
  MK,
  KIND,
  HINGE,
  RUN,
  KERF,
  TRIM,
  EDGE: WM.EDGE,
  r1,
};
