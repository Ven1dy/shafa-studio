/* Звук: синтез по событиям фильма */
import { hash } from '../../../base/fx/math.js';
import { soundChords, soundSaws, soundParts, soundBells } from './sound-events.js';
import { soundTools, mixSound } from './sound-tools.js';
import { LEN, PI, TL, FLIP } from '../timeline.js';

/* ---------- звук: синтез по событиям фильма ---------- */
export async function sound(L) {
  const F = 32000,
    X = new OfflineAudioContext(2, Math.ceil(LEN * F), F),
    out = X.createGain(),
    rnd = X.createBuffer(1, F * 2, F),
    d = rnd.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = hash(i * 0.731) * 2 - 1;
  const cmp = X.createDynamicsCompressor();
  cmp.threshold.value = -16;
  cmp.ratio.value = 5;
  out.gain.value = 0.8;
  out.connect(cmp);
  cmp.connect(X.destination);
  const { osc, noise } = soundTools(X, out, rnd);
  soundChords(osc);
  // бит появляется на раскрое и держится до конца сборки
  const hits = []; // короткие звуки: время, длина, громкость, сторона, форма волны
  const sweep = (f0, f1, k) => x => Math.sin(2 * PI * (f1 * x + ((f0 - f1) * (1 - Math.exp(-x * k))) / k));
  const kick = sweep(125, 48, 32),
    knock = sweep(210, 68, 26);
  for (let t = TL[2]; t < TL[7]; t += 0.6) {
    hits.push([t, 0.3, 0.3, 0, x => kick(x) * Math.exp(-x * 12)]);
    if (t > TL[2] + 2.4)
      hits.push([t + 0.3, 0.06, 0.035, 0.2, (x, i) => (d[(i * 3) % F] - d[(i * 3 + 1) % F]) * Math.exp(-x * 70)]);
  }
  const whoosh = (t, len, v) => {
    const b = noise('bandpass', 300, 1.1, t, len, [
      [len * 0.45, v],
      [len * 0.98, 0],
    ]);
    b.frequency.setValueAtTime(240, t);
    b.frequency.exponentialRampToValueAtTime(2600, t + len * 0.5);
    b.frequency.exponentialRampToValueAtTime(300, t + len);
  };
  whoosh(TL[1] - 0.1, 1.6, 0.5);
  whoosh(TL[1] + 3.2, 3.4, 0.32);
  whoosh(TL[5], 5.4, 0.5);
  whoosh(TL[7], 2.4, 0.45);
  whoosh(FLIP, 1.5, 0.28);
  soundSaws(osc, noise);
  soundParts({ L, F, d, hits, knock });
  soundBells(osc);
  return await mixSound(F, X, hits);
}
