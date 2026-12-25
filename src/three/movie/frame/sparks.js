/* Искры и опилки */
import { hash } from '../../../base/fx/math.js';
import { P } from '../scene.js';

/* искры и опилки: at(age) - положение пилы age секунд назад */
export function sparks(at, t, cx, cz, n, rate, z) {
  const i0 = Math.floor(t * rate);
  for (let j = 0; j < n; j++) {
    const id = i0 - j,
      age = t - id / rate,
      a = at(age);
    if (!a || !a.on) continue;
    const h = hash(id + cx),
      h2 = hash(id * 1.7 + 5),
      h3 = hash(id * 2.3 + 9),
      k = 1 - (age * rate) / n,
      f = -(500 + 1700 * h) * age,
      sd = (h2 - 0.5) * 900 * age,
      y = a.y - 90 + (300 + 1300 * h3) * age - 2300 * age * age;
    if (k <= 0 || y < 0) continue;
    const w = id % 3;
    P.add(
      cx + a.x + (a.v ? sd : f),
      y,
      cz + a.z + (a.v ? f : sd),
      z * (w ? 1 : 2.2) * (0.5 + k),
      k * (w ? 1.6 : 0.34),
      k * k * (w ? 0.8 : 0.26),
      k * k * (w ? 0.22 : 0.16),
    );
  }
  const a = at(0);
  if (a && a.on) P.add(cx + a.x, a.y - 88, cz + a.z, z * 16, 0.75, 0.34, 0.1);
}
