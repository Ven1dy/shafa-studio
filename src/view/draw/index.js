/* Чертежи SVG: лист раскроя и карта отверстий. Все в миллиметрах, масштаб задает viewBox */
import { col, ink, GR } from './colors.js';
import { part } from './part.js';
import { initPattern } from './pattern.js';
import { sheet } from './sheet.js';
import { f1, esc } from '../../base/lib/format.js';

export const Draw = { sheet, part, f1, esc, col, ink, GR };

export function initDraw() {
  initPattern();
}
