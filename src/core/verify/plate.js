/* Прогиб прямоугольной плиты методом Ритца */
import { E, NU } from './beam.js';

/* Система линейных уравнений, метод Гаусса с выбором строки */
function solve(A, y) {
  const n = y.length,
    M = A.map((row, i) => [...row, y[i]]);
  for (let i = 0; i < n; i++) {
    let k = i;
    for (let j = i + 1; j < n; j++) if (Math.abs(M[j][i]) > Math.abs(M[k][i])) k = j;
    [M[i], M[k]] = [M[k], M[i]];
    for (let j = i + 1; j < n; j++) {
      const f = M[j][i] / M[i][i];
      if (f) for (let c = i; c <= n; c++) M[j][c] -= f * M[i][c];
    }
  }
  const x = Array(n).fill(0);
  for (let i = n - 1; i >= 0; i--) {
    let s = M[i][n];
    for (let j = i + 1; j < n; j++) s -= M[i][j] * x[j];
    x[i] = s / M[i][i];
  }
  return x;
}

/* Производная порядка d от (y / b)^n: [множитель, показатель степени] или null, если она равна нулю */
function power(n, d, b) {
  let k = 1,
    e = n;
  for (let i = 0; i < d; i++) k *= e--;
  return k === 0 ? null : [k / b ** d, e];
}

/* Интеграл по y от 0 до b от произведения производных */
function overY(n, dn, k, dk, b) {
  const p = power(n, dn, b),
    q = power(k, dk, b);
  return p && q ? (p[0] * q[0] * b) / (p[1] + q[1] + 1) : 0;
}

/* Энергия изгиба для пары функций с общим числом полуволн m */
function stiffness(m, u, v, a, b, D) {
  const w2 = ((m * Math.PI) / a) ** 2,
    y = (du, dv) => overY(u, du, v, dv, b);
  return ((D * a) / 2) * (w2 * w2 * y(0, 0) + y(2, 2) - NU * w2 * (y(0, 2) + y(2, 0)) + 2 * (1 - NU) * w2 * y(1, 1));
}

/* Две плиты, соединенные жесткими перегородками по линиям x = a * k, k из at: прогибы на этих линиях равны.
   K - жесткость нагруженной плиты с царгой, K2 - второй плиты. Возвращает коэффициенты нагруженной плиты */
function solveTwin(K, K2, F, B, D, b, at) {
  const n = B.length,
    wave = (i, k) => Math.sin(B[i][0] * Math.PI * k),
    penalty = (D * 1e4) / b ** 2,
    Z = Array.from({ length: 2 * n }, () => Array(2 * n).fill(0));
  for (let i = 0; i < n; i++)
    for (let j = 0; j < n; j++) {
      const g = (penalty * at.reduce((s, k) => s + wave(i, k) * wave(j, k), 0)) / (B[i][1] + B[j][1] + 1);
      Z[i][j] = K[i][j] + g;
      Z[n + i][n + j] = K2[i][j] + g;
      Z[i][n + j] = Z[n + i][j] = -g;
    }
  return solve(Z, [...F, ...Array(n).fill(0)]).slice(0, n);
}

/* Плита a x b толщиной t: w = сумма c(m, n) sin(m pi x / a) (y / b)^n, y = 0 у стены. Поля o:
   back - есть опора у стены, twin - доли длины, где плита связана перегородками со второй такой же, q - давление, Н/мм2,
   rib - момент инерции царги под передней кромкой, мм4, waves - число полуволн.
   Возвращает функцию прогиба (x, y) в мм */
export function plate(a, b, t, o) {
  const D = (E * t ** 3) / 12 / (1 - NU * NU),
    B = [];
  for (let m = 1; m <= (o.waves || 9); m++) for (let n = o.back ? 1 : 0; n <= 4; n++) B.push([m, n]);
  const K2 = B.map(([m, u]) => B.map(([k, v]) => (k === m ? stiffness(m, u, v, a, b, D) : 0))),
    // царга работает только под нагруженной плитой
    K = K2.map((row, i) =>
      row.map((s, j) => (B[i][0] === B[j][0] ? s + (E * (o.rib || 0) * ((B[i][0] * Math.PI) / a) ** 4 * a) / 2 : s)),
    ),
    F = B.map(([m, u]) => (((o.q * (1 - Math.cos(m * Math.PI)) * a) / (m * Math.PI)) * b) / (u + 1)),
    c = o.twin && o.twin.length ? solveTwin(K, K2, F, B, D, b, o.twin) : solve(K, F);
  return (x, y) => c.reduce((s, k, i) => s + k * Math.sin((B[i][0] * Math.PI * x) / a) * (y / b) ** B[i][1], 0);
}
