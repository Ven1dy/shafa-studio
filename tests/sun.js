/* Проверка солнца: высота, азимут, восход и закат, свет в комнате, пятно на фасадах. Код выхода 1, если есть ошибки */
import assert from 'node:assert/strict';
import { WC } from '../src/core/calc/index.js';
import { Sun } from '../src/core/sun/index.js';

const deg = 180 / Math.PI,
  { winter, mid, summer } = Sun.DAYS,
  near = (name, have, want, tolerance) =>
    assert.ok(Math.abs(have - want) <= tolerance, `${name}: ${have}, нужно ${want}`),
  at = (day, hour, lat = 50) => {
    const { alt, az } = Sun.sunAt(day, hour * 60, lat / deg);
    return [alt * deg, az * deg];
  };

/* Полдень: высота 90 - широта + склонение, солнце на юге */
for (const [day, tilt] of [
  [winter, -23.44],
  [mid, 0],
  [summer, 23.44],
])
  for (const lat of [30, 50, 60]) {
    const [alt, az] = at(day, 12, lat);
    near(`полдень, день ${day}, широта ${lat}`, alt, 90 - lat + tilt, 0.1);
    near('азимут в полдень', az, 180, 0.01);
  }

/* Полночь: высота широта - 90 + склонение; равноденствие: восход на востоке в 6:00, закат на западе в 18:00 */
near('полночь летом', at(summer, 0)[0], 50 - 90 + 23.44, 0.1);
near('восход', at(mid, 6)[0], 0, 0.1);
near('восход, азимут', at(mid, 6)[1], 90, 0.1);
near('закат', at(mid, 18)[0], 0, 0.1);
near('закат, азимут', at(mid, 18)[1], 270, 0.1);

/* Восход и закат: косинус часового угла -tg(широта) * tg(склонение) */
for (const [day, rise] of [
  [winter, 8 + 4 / 60],
  [mid, 6],
  [summer, 3 + 56 / 60],
]) {
  const [a, z] = Sun.daylight(day);
  near(`восход, день ${day}`, a / 60, rise, 0.03);
  near('день симметричен', a + z, 1440, 1e-6);
  near('на восходе высота 0', at(day, a / 60)[0], 0, 1e-6);
}
assert.deepEqual(Sun.daylight(winter, 80 / deg), [720, 720], 'полярная ночь');
assert.deepEqual(Sun.daylight(summer, 80 / deg), [0, 1440], 'полярный день');

/* Симметрия относительно полудня */
for (const day of [winter, mid, summer])
  for (const h of [1, 3.5, 6, 9]) {
    const a = at(day, 12 - h),
      b = at(day, 12 + h);
    near('высота до и после полудня', a[0], b[0], 1e-9);
    near('азимут до и после полудня', a[1] + b[1], 360, 1e-9);
  }

/* Свет: направление единичной длины, перед окном z > 0, западное солнце справа, если смотреть из южного окна (минус x) */
const S = 4,
  W = 6,
  N = 0;
for (let m = 0; m < 1440; m += 10)
  for (let side = 0; side < 8; side++) {
    const l = Sun.lightAt(mid, m, side);
    near('длина направления', Math.hypot(...l.dir), 1, 1e-9);
    assert.ok(l.eve >= 0 && l.eve <= 1 && l.beam >= 0 && l.beam <= 1, 'доли от 0 до 1');
    if (l.alt <= 0 || l.dir[2] <= 0) assert.equal(l.beam, 0, 'прямые лучи только перед окном и над горизонтом');
  }
assert.ok(Sun.lightAt(mid, 15 * 60, S).dir[0] < 0, 'солнце на юго-западе');
near('окно на запад, закат', Sun.lightAt(mid, 18 * 60, W).dir[2], 1, 0.01);
assert.equal(Sun.lightAt(winter, 12 * 60, N).beam, 0, 'окно на север');

/* Днем рассеянный свет исходный, ночью полный вечерний режим, изменение за 10 минут без скачка */
assert.deepEqual([Sun.lightAt(summer, 780, S).eve, Sun.lightAt(summer, 780, S).sky], [0, [1, 1, 1]], 'день');
assert.deepEqual([Sun.lightAt(winter, 1320, S).eve, Sun.lightAt(winter, 1320, S).sky], [1, [1, 1, 1]], 'ночь');
for (const day of [winter, mid, summer])
  for (let m = 0; m < 1440; m += 10) {
    const a = Sun.lightAt(day, m, W),
      b = Sun.lightAt(day, m + 10, W);
    near('вечер без скачка', a.eve, b.eve, 0.2);
    near('лучи без скачка', a.beam, b.beam, 0.35);
  }

/* Пятно от окна: зимой в полдень на фасадах, летом только на полу */
const b = WC.build({}),
  hole = Sun.opening(b),
  spot = (day, hour, side) => Sun.reach(Sun.lightAt(day, hour * 60, side), hole, b);
assert.equal(spot(winter, 12, S), 'front');
assert.equal(spot(summer, 12, S), 'room');
assert.equal(spot(summer, 8, W), 'away');
assert.equal(spot(winter, 22, S), 'night');

assert.deepEqual([870, 0, 1440, 485].map(Sun.clock), ['14:30', '0:00', '0:00', '8:05'], 'время');
console.log('солнце: верно');
