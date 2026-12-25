/* Звуки фильма: фон, пилы, детали, сверление, сведение */
import { hash } from '../../../base/fx/math.js';
import { LEN, CUT0, CUTD, PI, TL } from '../timeline.js';

/* Фон: аккорды по восемь секунд */
export function soundChords(osc) {
  // фон: аккорды по восемь секунд
  const CH = [
    [110, 220, 277.2, 329.6],
    [92.5, 185, 277.2, 440],
    [146.8, 220, 293.7, 370],
    [82.4, 207.7, 246.9, 329.6],
  ];
  for (let i = 0; i * 8 < LEN; i++) {
    const c = CH[i % 4],
      t = i * 8;
    c.forEach((f, j) =>
      [-1.2, 1.3].forEach((dt, n) =>
        osc(
          j ? 'triangle' : 'sawtooth',
          f + (dt * f) / 440,
          t,
          9.8,
          [
            [2, j ? 0.028 : 0.04],
            [7.4, j ? 0.024 : 0.036],
            [9.7, 0],
          ],
          n ? 0.5 : -0.5,
          j ? 1500 : 260,
        ),
      ),
    );
  }
}

/* Пилы: шум и гудение */
export function soundSaws(osc, noise) {
  // пилы: шум и гудение
  const s1 = noise('bandpass', 3100, 5, CUT0, CUTD, [
      [0.6, 0.1],
      [CUTD - 0.8, 0.15],
      [CUTD - 0.05, 0],
    ]),
    s2 = noise(
      'bandpass',
      5600,
      7,
      CUT0,
      CUTD,
      [
        [0.6, 0.05],
        [CUTD - 0.8, 0.08],
        [CUTD - 0.05, 0],
      ],
      0.4,
    );
  for (let i = 0; i < CUTD * 5; i++) {
    s1.frequency.setValueAtTime(2700 + 900 * hash(i), CUT0 + i / 5);
    s2.frequency.setValueAtTime(5200 + 1400 * hash(i + 50), CUT0 + i / 5);
  }
  osc(
    'sawtooth',
    118,
    CUT0,
    CUTD,
    [
      [0.6, 0.05],
      [CUTD - 0.8, 0.06],
      [CUTD - 0.05, 0],
    ],
    -0.2,
    700,
  );
}

/* Детали и сверление */
export function soundParts({ L, F, d, hits, knock }) {
  for (const p of L.X) {
    const f = 660 + 220 * Math.floor(hash(p.td) * 3),
      w = 2 * PI * f;
    hits.push([p.td, 0.16, 0.03, hash(p.sg) - 0.5, x => Math.sin(w * x) * Math.exp(-x * 22)]);
    hits.push([
      p.ts + 0.85,
      0.2,
      0.13,
      (p.c.x - 825) / 1400,
      (x, i) => knock(x) * Math.exp(-x * 20) + 0.5 * d[i] * Math.exp(-x * 130),
    ]);
  }
  L.holes.forEach((h, i) => {
    if (i % 3) return;
    const w = 2 * PI * (1500 + 1700 * hash(i)),
      o = Math.floor(hash(i + 9) * F);
    hits.push([
      h.t - 0.05,
      0.1,
      0.06,
      hash(i * 3) * 1.4 - 0.7,
      (x, j) => (Math.sin(w * x) * 0.5 + d[o + j] * 0.8) * Math.min(1, x / 0.012) * Math.exp(-x * 38),
    ]);
  });
}

/* Кромка и финал */
export function soundBells(osc) {
  for (let i = 0; i < 26; i++)
    osc(
      'sine',
      [880, 1108.7, 1318.5, 1760][i % 4],
      TL[3] + 1.2 + i * 0.17,
      0.5,
      [
        [0.01, 0.022],
        [0.48, 0],
      ],
      hash(i) - 0.5,
    );
  [440, 554.4, 659.3, 880, 1108.7].forEach((f, i) => {
    osc(
      'sine',
      f,
      TL[7] + 1.3 + i * 0.09,
      3,
      [
        [0.02, 0.06],
        [2.9, 0],
      ],
      i / 4 - 0.5,
    );
    osc(
      'sine',
      f,
      TL[9] + 1.6 + i * 0.09,
      4,
      [
        [0.02, 0.06],
        [3.9, 0],
      ],
      0.5 - i / 4,
    );
  });
}
