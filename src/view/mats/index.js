/* Общие материалы, свет и комната для 3D-модели и анимации сборки */
import { dress, lookOf, woodImage } from './dress.js';
import { geo, uv } from './geometry.js';
import { img, TILE } from './images.js';
import { setup } from './light.js';
import { make } from './materials.js';
import { room } from './room.js';
import { things } from './things.js';

export const Mats = {
  ready: () => Promise.all(['D', 'floor', 'concrete'].map(img)),
  make,
  dress,
  lookOf,
  woodImage,
  setup,
  geo,
  uv,
  room,
  things,
  TILE,
};
