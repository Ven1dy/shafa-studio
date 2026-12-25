/* Выгрузка файлов: DXF, GLB, USDZ, ZIP, заказ в цех */
import { cnc, part, sheet, outline, layer } from './cnc.js';
import { glb } from './glb.js';
import { order, orderCheck } from './order.js';
import { orderSheets } from './order-sheets.js';
import { phase, END } from './model3.js';
import { usdz } from './usdz.js';
import { zip, crc } from './zip.js';

export const Out = {
  zip,
  crc,
  cnc,
  order,
  orderCheck,
  orderSheets,
  part,
  sheet,
  outline,
  layer,
  glb,
  usdz,
  phase,
  END,
};
