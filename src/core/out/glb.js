/* Модель GLB */
import { glbMotion, glbPack } from './glb-pack.js';
import { parts3, MATS, matName, gname } from './model3.js';

export function glb(b, jpg, o) {
  o = o || {};
  const M = parts3(b, o.all),
    used = MATS(o.tint).filter(m => M.O.some(q => q.mat === m.k)),
    bin = [],
    J = {
      asset: { version: '2.0', generator: 'garderob portal' },
      scene: 0,
      scenes: [{ name: 'Гардероб', nodes: [0] }],
      nodes: [{ name: 'Гардероб', translation: M.root, children: [] }],
      meshes: [],
      accessors: [],
      bufferViews: [],
      buffers: [],
      materials: [],
      animations: [],
    };
  let at = 0;
  const view = (a, tg) => {
    const u = a instanceof Uint8Array ? a : new Uint8Array(a.buffer);
    while (at % 4) {
      bin.push(new Uint8Array(1));
      at++;
    }
    J.bufferViews.push(Object.assign({ buffer: 0, byteOffset: at, byteLength: u.length }, tg ? { target: tg } : {}));
    bin.push(u);
    at += u.length;
    return J.bufferViews.length - 1;
  };
  const acc = (arr, type, n, tg, mm) => {
    const a = {
      bufferView: view(arr, tg),
      componentType: arr instanceof Uint16Array ? 5123 : 5126,
      count: arr.length / n,
      type,
    };
    if (mm) {
      a.min = [];
      a.max = [];
      for (let k = 0; k < n; k++) {
        let x = 1e9,
          y = -1e9;
        for (let i = k; i < arr.length; i += n) {
          x = Math.min(x, arr[i]);
          y = Math.max(y, arr[i]);
        }
        a.min.push(x);
        a.max.push(y);
      }
    }
    J.accessors.push(a);
    return J.accessors.length - 1;
  };
  if (used.some(m => m.tex)) {
    J.images = [{ bufferView: view(jpg), mimeType: 'image/jpeg', name: 'dub' }];
    J.samplers = [{ magFilter: 9729, minFilter: 9987, wrapS: 33648, wrapT: 33648 }];
    J.textures = [{ sampler: 0, source: 0 }];
  }
  for (const m of used)
    J.materials.push({
      name: matName(m.k),
      pbrMetallicRoughness: Object.assign(
        { baseColorFactor: [...m.rgb, 1], roughnessFactor: m.r, metallicFactor: m.m },
        m.tex ? { baseColorTexture: { index: 0 } } : {},
      ),
    });
  const node = n => {
      J.nodes.push(n);
      return J.nodes.length - 1;
    },
    at0 = J.nodes[0].children,
    gi = {};
  for (const g of M.G) {
    gi[g.id] = node({ name: gname(g), translation: g.o.map(v => v / 1000), children: [] });
    at0.push(gi[g.id]);
  }
  for (const q of M.O) {
    const S = q.S,
      uv = new Float32Array(S.U);
    for (let i = 1; i < uv.length; i += 2) uv[i] = 1 - uv[i];
    J.meshes.push({
      name: q.name,
      primitives: [
        {
          attributes: {
            POSITION: acc(new Float32Array(S.P), 'VEC3', 3, 34962, 1),
            NORMAL: acc(new Float32Array(S.N), 'VEC3', 3, 34962),
            TEXCOORD_0: acc(uv, 'VEC2', 2, 34962),
          },
          indices: acc(new Uint16Array(S.I), 'SCALAR', 1, 34963),
          material: used.findIndex(m => m.k === q.mat),
        },
      ],
    });
    (q.g ? J.nodes[gi[q.g]].children : at0).push(node({ name: q.name, mesh: J.meshes.length - 1 }));
  }
  glbMotion(M, J, acc, gi);
  while (at % 4) {
    bin.push(new Uint8Array(1));
    at++;
  }
  J.buffers.push({ byteLength: at });
  return glbPack(bin, J, at);
}
