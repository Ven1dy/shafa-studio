/* Расчет проекта: детали, отверстия, раскрой, итоги */
import { assembly, jointStep } from './assembly.js';
import { boxes } from './boxes.js';
import { build } from './build.js';
import { MAT, MK, HINGE, RUN, KERF, TRIM } from './constants.js';
import { groups, where, xy } from './holes.js';
import { json, DEEP } from './json.js';
import { KIND } from './kinds.js';
import { need, nest, nestFirst } from './nest.js';
import { fewer } from './nest-move.js';
import { lastRest, nestOwn, useful } from './offcut.js';
import { add, pieces, read, write, wrong } from './offcut-list.js';
import { bought, boughtOnly, countText, ownOnes, sheetName, sheetNo, size, trims } from './sheet.js';
import { spares } from './spare.js';
import { SHELF } from './shelf.js';
import { HOME, HOME_EDGE, TONED, swap, tooBig } from './swap.js';
import { places, placeName } from './places.js';
import { totals, staples } from './totals.js';
import { r1 } from '../../base/lib/format.js';
import { WM } from '../model/index.js';

export const WC = {
  build,
  assembly,
  jointStep,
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
  // свои обрезки: раскрой и список
  OWN: { nest: nestOwn, useful, lastRest, add, pieces, read, write, wrong },
  bought,
  boughtOnly,
  countText,
  ownOnes,
  sheetName,
  sheetNo,
  size,
  trims,
  spares,
  totals,
  staples,
  places,
  placeName,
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
  xy,
  where,
  groups,
};
