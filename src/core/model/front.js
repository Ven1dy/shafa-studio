/* Детали модели: фасады, фальшпанель и ее каркас */
import { T } from './materials.js';

/* Глухие фасады, двери и фальшпанели */
export function addFronts({ p, W, add, mir, pass, dw, fh, PUR }) {
  // --- фасады
  for (const s of [0, 1])
    add('fix', 'Фасад глухой', 'F', 'yx', PUR, [mir(s, 0, 400), 6, 0, 400, 2092, T], {
      layer: 'glux',
      note: '6 мм от пола',
    });
  if (p.doors) {
    add('door', 'Дверь', 'F', 'yx', PUR, [403, 8, 0, dw, 2089, T], {
      layer: 'doors',
      move: { t: 'door', id: 'dl', px: 403, dir: 1 },
      note: '8 мм от пола; зазоры 3/2/3 мм',
    });
    add('door', 'Дверь', 'F', 'yx', PUR, [403 + dw + 2, 8, 0, dw, 2089, T], {
      layer: 'doors',
      move: { t: 'door', id: 'dr', px: W - 403, dir: -1 },
      note: '8 мм от пола; зазоры 3/2/3 мм',
    });
  }
  add('fal1', 'Фальшпанель крайняя', 'F', 'yx', PUR, [0, 2100, 0, 400, fh, T], { layer: 'falsh' });
  add('fal1', 'Фальшпанель крайняя', 'F', 'yx', PUR, [W - 400, 2100, 0, 400, fh, T], { layer: 'falsh' });
  add('fal2', 'Фальшпанель средняя', 'F', 'yx', PUR, [400, 2100, 0, pass / 2, fh, T], { layer: 'falsh' });
  add('fal2', 'Фальшпанель средняя', 'F', 'yx', PUR, [400 + pass / 2, 2100, 0, pass / 2, fh, T], { layer: 'falsh' });
}

/* Каркас фальшпанели, на него крепится натяжной потолок */
export function addFrontFrame(W, H, add, fh) {
  // --- каркас фальшпанели (на него крепится натяжной потолок)
  add('kf1', 'Каркас фальшпанели: верх и низ', 'B', 'xd', 'A2,A0,A0,A0', [0, 2100, T, W, T, 100], { layer: 'falsh' });
  add('kf1', 'Каркас фальшпанели: верх и низ', 'B', 'xd', 'A2,A0,A0,A0', [0, H - T, T, W, T, 100], {
    layer: 'falsh',
  });
  const ribs = [0, 391, W - 409, W - T];
  for (const x of ribs)
    add('kf2', 'Каркас фальшпанели: ребро', 'B', 'yd', 'A0,A0,,', [x, 2118, T, T, fh - 36, 100], { layer: 'falsh' });
  const ys = Math.round(H - 280 - 50);
  add('kf3', 'Каркас фальшпанели: планка крайняя', 'B', 'xy', 'A0,A0,,', [T, ys, T, 373, 100, T], {
    layer: 'falsh',
    note: 'стягивает фасады изнутри',
  });
  add('kf4', 'Каркас фальшпанели: планка средняя', 'B', 'xy', 'A0,A0,,', [409, ys, T, W - 818, 100, T], {
    layer: 'falsh',
    note: 'перекрывает стык средних фальшпанелей',
  });
  add('kf3', 'Каркас фальшпанели: планка крайняя', 'B', 'xy', 'A0,A0,,', [W - 391, ys, T, 373, 100, T], {
    layer: 'falsh',
    note: 'стягивает фасады изнутри',
  });
}
