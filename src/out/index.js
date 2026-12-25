/* Выгрузка файлов: DXF, GLB, USDZ, ZIP */
import { cnc, part, sheet, outline, layer } from './cnc.js';
import { glb } from './glb.js';
import { phase, END } from './model3.js';
import { usdz } from './usdz.js';
import { zip, crc } from './zip.js';

export const Out = { zip, crc, cnc, part, sheet, outline, layer, glb, usdz, phase, END };
