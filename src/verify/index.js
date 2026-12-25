/* Проверки до распила и при приемке: обмер ниши, прогиб полок, допуски деталей. Размеры в мм, вес в кг, сила в Н */
import { accept, diag, SQ, TOL } from './accept.js';
import { beam, E, LIM, NU } from './beam.js';
import { plate } from './plate.js';
import { RIB, shelves } from './shelves.js';
import { HGT, survey } from './survey.js';

export const Verify = { HGT, survey, E, NU, LIM, beam, plate, RIB, shelves, TOL, SQ, accept, diag };
