/* GLB: движение дверей и запись файла */
import { TT, phase } from './model3.js';
import { utf } from './units.js';

/* Движение дверей и ящиков */
export function glbMotion(M, J, acc, gi) {
  // без дверей и ящиков двигаться нечему, а пустая анимация нарушает формат
  if (!M.G.length) {
    delete J.animations;
    return;
  }
  const A = { name: 'Открыть и закрыть', channels: [], samplers: [] },
    tm = acc(new Float32Array(TT), 'SCALAR', 1, 0, 1);
  for (const g of M.G) {
    const door = g.m.t === 'door',
      v = TT.flatMap(t => {
        const k = phase(g.id, t);
        if (door) {
          const a = (-g.m.dir * k * 1.6) / 2;
          return [0, Math.sin(a), 0, Math.cos(a)];
        }
        return [(g.o[0] + g.m.dir * g.m.dist * k) / 1000, 0, 0];
      });
    A.samplers.push({
      input: tm,
      output: acc(new Float32Array(v), door ? 'VEC4' : 'VEC3', door ? 4 : 3),
      interpolation: 'LINEAR',
    });
    A.channels.push({
      sampler: A.samplers.length - 1,
      target: { node: gi[g.id], path: door ? 'rotation' : 'translation' },
    });
  }
  J.animations.push(A);
}

/* Заголовок, JSON и данные в одном файле */
export function glbPack(bin, J, at) {
  let js = utf(JSON.stringify(J));
  if (js.length % 4) {
    const p = new Uint8Array(js.length + 4 - (js.length % 4)).fill(32);
    p.set(js);
    js = p;
  }
  const out = new Uint8Array(28 + js.length + at),
    d = new DataView(out.buffer);
  [0x46546c67, 2, out.length, js.length, 0x4e4f534a].forEach((v, i) => d.setUint32(i * 4, v, true));
  out.set(js, 20);
  d.setUint32(20 + js.length, at, true);
  d.setUint32(24 + js.length, 0x004e4942, true);
  let p = 28 + js.length;
  for (const a of bin) {
    out.set(a, p);
    p += a.length;
  }
  return out;
}
