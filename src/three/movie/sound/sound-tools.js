/* Генераторы звука */
import { hash } from '../../../base/fx/math.js';
import { PI } from '../timeline.js';

/* Огибающая, тон и шум */
export function soundTools(X, out, rnd) {
  const env = (p, t, l) => {
    p.setValueAtTime(0.0001, Math.max(0, t));
    for (const [dt, v] of l) p.linearRampToValueAtTime(Math.max(0.0001, v), t + dt);
  };
  const osc = (type, f, t, len, l, pan, cut) => {
    const o = X.createOscillator(),
      g = X.createGain(),
      q = X.createStereoPanner();
    o.type = type;
    o.frequency.value = f;
    q.pan.value = pan || 0;
    env(g.gain, t, l);
    let n = o;
    if (cut) {
      const b = X.createBiquadFilter();
      b.type = 'lowpass';
      b.frequency.value = cut;
      o.connect(b);
      n = b;
    }
    n.connect(g);
    g.connect(q);
    q.connect(out);
    o.start(t);
    o.stop(t + len);
    return o;
  };
  const noise = (type, f, Q, t, len, l, pan) => {
    const s = X.createBufferSource(),
      b = X.createBiquadFilter(),
      g = X.createGain(),
      q = X.createStereoPanner();
    s.buffer = rnd;
    s.loop = true;
    b.type = type;
    b.frequency.value = f;
    b.Q.value = Q;
    q.pan.value = pan || 0;
    env(g.gain, t, l);
    s.connect(b);
    b.connect(g);
    g.connect(q);
    q.connect(out);
    s.start(t, hash(t) * 1.5);
    s.stop(t + len);
    return b;
  };
  return { osc, noise };
}

/* Сведение коротких звуков и выравнивание громкости */
export async function mixSound(F, X, hits) {
  const r = await X.startRendering(),
    n = r.length,
    ch = [r.getChannelData(0), r.getChannelData(1)];
  for (const [t, len, v, pan, f] of hits) {
    const i0 = Math.max(0, Math.round(t * F)),
      m = Math.min(n - i0, Math.round(len * F)),
      q = Math.max(-1, Math.min(1, pan)),
      a = v * Math.cos(((q + 1) * PI) / 4) * 1.4,
      b = v * Math.sin(((q + 1) * PI) / 4) * 1.4;
    for (let i = 0; i < m; i++) {
      const y = f(i / F, i);
      ch[0][i0 + i] += y * a;
      ch[1][i0 + i] += y * b;
    }
  }
  const fade = F * 2.5;
  let pk = 0.01;
  for (let c = 0; c < 2; c++) for (const v of r.getChannelData(c)) pk = Math.max(pk, Math.abs(v));
  for (let c = 0; c < 2; c++) {
    const a = r.getChannelData(c);
    for (let i = 0; i < n; i++) a[i] *= 0.85 / pk;
    for (let i = 0; i < fade; i++) a[n - 1 - i] *= i / fade;
  }
  return r;
}
