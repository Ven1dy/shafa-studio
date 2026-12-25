/* Расчет проекта: детали, отверстия, раскрой, итоги */
import { boxes } from './boxes.js';
import { build } from './build.js';
import { MAT, MK, HINGE, RUN, KERF, TRIM } from './constants.js';
import { json, DEEP } from './json.js';
import { KIND } from './kinds.js';
import { nest } from './nest.js';
import { SHELF } from './shelf.js';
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
  nest,
  totals,
  staples,
  MAT,
  MK,
  KIND,
  HINGE,
  RUN,
  KERF,
  TRIM,
  EDGE: WM.EDGE,
  r1,
};
