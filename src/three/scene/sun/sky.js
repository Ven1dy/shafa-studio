/* Перенос света неба на источники сцены. state.sky = null - исходный свет без изменений */
import { LT } from '../render/materials.js';
import { state } from '../state.js';
import { aim } from './beam.js';

const ROOM = 0.4; // освещенность от фона S.environment в единицах HemisphereLight
let home; // исходные цвета источников

const least = () => Math.min(...state.sky.sky);

/* Множитель фона. Фон нельзя окрасить, поэтому берется меньшая составляющая оттенка, остаток добавляет skyLight */
export const skyPart = () => (state.sky ? least() : 1);

/* Оттенок неба для света купола в фотокачестве */
export const skyTint = color => {
  if (state.sky) color.multiply(new THREE.Color(...state.sky.sky));
  return color;
};

/* Вызывается из setEve после установки силы источников. eve - сглаженная доля вечера */
export function skyLight(eve) {
  const { sun, hemi } = LT,
    s = state.sky;
  sun.color.copy(home.sun);
  hemi.color.copy(home.hemi);
  hemi.groundColor.copy(home.ground);
  if (s) {
    skyTint(sun.color);
    const add = new THREE.Color(...s.sky.map(v => ((v - least()) * ROOM * (1 - 0.78 * eve)) / hemi.intensity));
    skyTint(hemi.color).add(add);
    skyTint(hemi.groundColor).add(add);
  }
  aim(s, eve);
}

export function initSky() {
  home = { sun: LT.sun.color.clone(), hemi: LT.hemi.color.clone(), ground: LT.hemi.groundColor.clone() };
}
