/* Солнце: положение на небе, свет в комнате, пятно от окна */
import { DAYS, SIDES, clock, daylight, sunAt } from './position.js';
import { lightAt } from './sky.js';
import { opening, reach } from './opening.js';

export const Sun = { DAYS, SIDES, clock, daylight, sunAt, lightAt, opening, reach };
