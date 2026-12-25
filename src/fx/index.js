/* Эффекты 3D: разборка, растворение комнаты, студия, частицы */
import { dissolve } from './dissolve.js';
import { cl, ez, hash, BG } from './math.js';
import { points } from './points.js';
import { pull, lag, part } from './pull.js';
import { render } from './render.js';
import { studio } from './studio.js';

export const FX = { cl, ez, hash, BG, pull, lag, part, dissolve, studio, render, points };
