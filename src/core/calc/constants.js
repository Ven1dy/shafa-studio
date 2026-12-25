/* Припуски, материалы с ХДФ, разметка петель и направляющих */
import { WM } from '../model/index.js';

export const T = 18;
export const KERF = 4;
export const TRIM = 10;

export const MAT = Object.assign({}, WM.MAT, {
  H: { name: 'ХДФ 3 мм в тон антрацита', use: 'задняя стенка', short: 'ХДФ 3 мм', grain: false, L: 2800, W: 2070 },
});

export const MK = ['F', 'B', 'D', 'H'];

export const DENSITY = { F: 680, B: 680, D: 680, H: 850 }; // кг/м3: ДСП и ХДФ

/* Петля Blum 79B9550, планка 173H7130 (каталог 2022/2023, с. 95 и 146); направляющая Hettich KA 5632/350 (MS 10924) */
export const HINGE = {
  TB: 5,
  cup: 35,
  cupDepth: 13,
  sx: 9.5,
  sy: 22.5,
  plate: 21.5,
  py: 16,
  deep: 23,
  y: [196, 596, 1128, 1549, 1962],
};

export const RUN = { cab: [37, 133, 197], rear: 346.3, rearDy: -14.5, box: [37, 165, 266.5] };
export const NOTCH = { w: 75, h: 80 };
