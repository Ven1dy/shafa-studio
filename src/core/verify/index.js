/* Проверки до распила и при приемке: обмер ниши, прогиб полок, нагрузка на фурнитуру, допуски деталей. Размеры в мм, вес в кг, сила в Н */
import { accept, diag, SQ, TOL } from './accept.js';
import { beam, E, LIM, NU } from './beam.js';
import { fittings } from './fittings.js';
import { mixWhy } from './mix.js';
import { plate } from './plate.js';
import { shelves } from './shelves.js';
import { HGT, survey } from './survey.js';

export const Verify = { HGT, survey, E, NU, LIM, beam, plate, shelves, fittings, mixWhy, TOL, SQ, accept, diag };
