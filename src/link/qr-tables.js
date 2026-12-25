/* QR-код: таблицы, коррекция ошибок, маски */

/* ---------- QR-код: байтовый режим, версии 1-12, коррекция L или M ---------- */
export const EC = {
  L: [[7, 10, 15, 20, 26, 18, 20, 24, 30, 18, 20, 24], [1, 1, 1, 1, 1, 2, 2, 2, 2, 4, 4, 4], 1],
  M: [[10, 16, 26, 18, 24, 16, 18, 22, 22, 26, 30, 22], [1, 1, 1, 2, 2, 4, 4, 4, 5, 5, 5, 8], 0],
};

export const raw = v => {
  let r = (16 * v + 128) * v + 64;
  if (v >= 2) {
    const a = Math.floor(v / 7) + 2;
    r -= (25 * a - 10) * a - 55;
    if (v >= 7) r -= 36;
  }
  return r;
};

export const room = (v, e) => (raw(v) >> 3) - EC[e][0][v - 1] * EC[e][1][v - 1];

const mul = (x, y) => {
  let z = 0;
  for (let i = 7; i >= 0; i--) {
    z = (z << 1) ^ ((z >>> 7) * 0x11d);
    z ^= ((y >>> i) & 1) * x;
  }
  return z;
};

export const poly = n => {
  const r = Array(n).fill(0);
  r[n - 1] = 1;
  let k = 1;
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      r[j] = mul(r[j], k);
      if (j + 1 < n) r[j] ^= r[j + 1];
    }
    k = mul(k, 2);
  }
  return r;
};

export const rest = (d, g) => {
  const r = g.map(() => 0);
  for (const b of d) {
    const f = b ^ r.shift();
    r.push(0);
    g.forEach((c, i) => (r[i] ^= mul(c, f)));
  }
  return r;
};

export const align = v => {
  if (v === 1) return [];
  const k = Math.floor(v / 7) + 2,
    st = Math.ceil((v * 4 + 4) / (k * 2 - 2)) * 2,
    r = [6];
  for (let p = v * 4 + 10; r.length < k; p -= st) r.splice(1, 0, p);
  return r;
};

export const MASK = [
  (x, y) => (x + y) % 2,
  (x, y) => y % 2,
  x => x % 3,
  (x, y) => (x + y) % 3,
  (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2,
  (x, y) => ((x * y) % 2) + ((x * y) % 3),
  (x, y) => (((x * y) % 2) + ((x * y) % 3)) % 2,
  (x, y) => (((x + y) % 2) + ((x * y) % 3)) % 2,
];
