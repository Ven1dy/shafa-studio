/* Положение солнца: высота и азимут по широте, дню года и местному солнечному времени */

const RAD = Math.PI / 180,
  LAT = 50 * RAD;

/* Стороны света по часовой стрелке от севера, шаг 45 градусов */
export const SIDES = ['С', 'СВ', 'В', 'ЮВ', 'Ю', 'ЮЗ', 'З', 'СЗ'];

/* Дни солнцестояний и равноденствия, номер дня в году */
export const DAYS = { winter: 355, mid: 81, summer: 172 };

/* Склонение по формуле Купера, погрешность до 1,5 градуса */
const tilt = day => 23.45 * RAD * Math.sin((2 * Math.PI * (284 + day)) / 365);

/* minutes - минуты от полуночи, в 12:00 солнце на юге. az - от севера по часовой стрелке, 0..2 пи */
export function sunAt(day, minutes, lat = LAT) {
  const d = tilt(day),
    h = ((minutes - 720) / 720) * Math.PI,
    up = Math.sin(lat) * Math.sin(d) + Math.cos(lat) * Math.cos(d) * Math.cos(h),
    east = -Math.cos(d) * Math.sin(h),
    north = Math.cos(lat) * Math.sin(d) - Math.sin(lat) * Math.cos(d) * Math.cos(h);
  return {
    alt: Math.asin(Math.max(-1, Math.min(1, up))),
    az: (Math.atan2(east, north) + 2 * Math.PI) % (2 * Math.PI),
  };
}

/* Восход и закат в минутах от полуночи. Полярная ночь: [720, 720], полярный день: [0, 1440] */
export function daylight(day, lat = LAT) {
  const c = -Math.tan(lat) * Math.tan(tilt(day)),
    half = (Math.acos(Math.max(-1, Math.min(1, c))) / Math.PI) * 720;
  return [720 - half, 720 + half];
}

/* Минуты в "14:30" */
export const clock = minutes => {
  const m = Math.round(minutes) % 1440;
  return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`;
};
