/* Сглаживание, ограничение, псевдослучайные числа */

export const cl = (x, a, z) => Math.max(a === undefined ? 0 : a, Math.min(z === undefined ? 1 : z, x));

export const ez = x => {
  x = cl(x);
  return x * x * (3 - 2 * x);
};

export const hash = n => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

export const BG = 0x151617;
