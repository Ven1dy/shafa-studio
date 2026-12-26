/* Сторона окна и время года: хранение в Store одной строкой "номер стороны.время года" */
import { Store } from '../../../base/store/index.js';
import { Sun } from '../../../core/sun/index.js';

const KEY = 'sun-view';

/* Без записи или с неизвестным значением: окно на юг, равноденствие */
export function readView() {
  const [side, season] = String(Store.get(KEY) || '').split('.');
  return /^[0-7]$/.test(side) && Object.hasOwn(Sun.DAYS, season) ? { side: +side, season } : { side: 4, season: 'mid' };
}

export const saveView = (side, season) => Store.set(KEY, `${side}.${season}`);
