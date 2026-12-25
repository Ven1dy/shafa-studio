/* Состав корпуса: список деталей с координатами для заданных размеров */
import { addSideModules, addBackModule } from './body.js';
import { addFronts, addFrontFrame } from './front.js';
import { DEF } from './materials.js';
import { addWallPanel, addNightstand, addExtras } from './room.js';
import { listRows } from './rows.js';

export function build(p) {
  p = Object.assign({}, DEF, p);
  const { W, Wb, H, P } = p,
    parts = [],
    extra = [];
  // axes: какая ось - длина L и какая - ширина Wd детали
  const add = (code, name, mat, ax, e, box, o) => {
    const dim = { x: box[3], y: box[4], d: box[5] };
    parts.push(
      Object.assign(
        { code, name, mat, L: dim[ax[0]], Wd: dim[ax[1]], ax, e: e.split(','), box, layer: 'korpus', note: '' },
        o,
      ),
    );
  };
  const mir = (side, x, w) => (side ? W - x - w : x); // зеркало для правого модуля
  const pass = W - 800,
    dw = (pass - 8) / 2,
    fh = H - 2100,
    off = (W - Wb) / 2;
  const PUR = 'P2,P2,P2,P2';

  addFronts({ W, add, mir, pass, dw, fh, PUR });

  addFrontFrame(W, H, add, fh);

  addSideModules({ p, extra, add, mir, PUR });

  addBackModule(W, Wb, add, off);

  const LP = addWallPanel(P, extra, add);

  addNightstand(add);

  addExtras({ W, Wb, extra, dw, off });

  const rows = listRows(parts);
  return { p, parts, extra, rows, LP };
}
