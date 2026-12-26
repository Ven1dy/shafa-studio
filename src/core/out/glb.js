/* Модель GLB */
import { glbMotion, glbPack } from './glb-pack.js';
import { parts3, MATS, matName, gname } from './model3.js';

/* Заготовка файла: J - описание glTF, bin - части двоичных данных, at - их общая длина, байт */
const blank = root => ({
  bin: [],
  J: {
    asset: { version: '2.0', generator: 'garderob portal' },
    scene: 0,
    scenes: [{ name: 'Гардероб', nodes: [0] }],
    nodes: [{ name: 'Гардероб', translation: root, children: [] }],
    meshes: [],
    accessors: [],
    bufferViews: [],
    buffers: [],
    materials: [],
    animations: [],
  },
  at: 0,
});

/* Формат требует начинать каждый участок данных с адреса, кратного 4 */
function pad(file) {
  while (file.at % 4) {
    file.bin.push(new Uint8Array(1));
    file.at++;
  }
}

/* Участок данных, возвращает его номер. tg - назначение: 34962 вершины, 34963 индексы */
function view(file, a, tg) {
  const u = a instanceof Uint8Array ? a : new Uint8Array(a.buffer);
  pad(file);
  file.J.bufferViews.push(
    Object.assign({ buffer: 0, byteOffset: file.at, byteLength: u.length }, tg ? { target: tg } : {}),
  );
  file.bin.push(u);
  file.at += u.length;
  return file.J.bufferViews.length - 1;
}

/* Массив чисел по n в элементе, возвращает номер описания. mm - записать наименьшее и наибольшее значение */
function accessor(file, arr, type, n, tg, mm) {
  const a = {
    bufferView: view(file, arr, tg),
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
  file.J.accessors.push(a);
  return file.J.accessors.length - 1;
}

/* Материалы и картинка рисунка дуба, если он нужен хотя бы одному */
function materials(file, used, jpg) {
  const J = file.J;
  if (used.some(m => m.tex)) {
    J.images = [{ bufferView: view(file, jpg), mimeType: 'image/jpeg', name: 'dub' }];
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
}

const node = (J, n) => {
  J.nodes.push(n);
  return J.nodes.length - 1;
};

/* Узлы дверей и ящиков, возвращает номера узлов по id группы. Начало группы переводится из мм в метры */
function groups(J, G) {
  const gi = {};
  for (const g of G) {
    gi[g.id] = node(J, { name: gname(g), translation: g.o.map(v => v / 1000), children: [] });
    J.nodes[0].children.push(gi[g.id]);
  }
  return gi;
}

/* Сетка и узел каждой детали: в своей группе или в корне */
function meshes(file, O, used, gi) {
  const J = file.J;
  for (const q of O) {
    const S = q.S,
      uv = new Float32Array(S.U);
    // в glTF ось v текстуры направлена вниз
    for (let i = 1; i < uv.length; i += 2) uv[i] = 1 - uv[i];
    J.meshes.push({
      name: q.name,
      primitives: [
        {
          attributes: {
            POSITION: accessor(file, new Float32Array(S.P), 'VEC3', 3, 34962, 1),
            NORMAL: accessor(file, new Float32Array(S.N), 'VEC3', 3, 34962),
            TEXCOORD_0: accessor(file, uv, 'VEC2', 2, 34962),
          },
          indices: accessor(file, new Uint16Array(S.I), 'SCALAR', 1, 34963),
          material: used.findIndex(m => m.k === q.mat),
        },
      ],
    });
    (q.g ? J.nodes[gi[q.g]].children : J.nodes[0].children).push(node(J, { name: q.name, mesh: J.meshes.length - 1 }));
  }
}

export function glb(b, jpg, o) {
  o = o || {};
  const M = parts3(b, o.all),
    used = MATS(o.tint).filter(m => M.O.some(q => q.mat === m.k)),
    file = blank(M.root);
  materials(file, used, jpg);
  const gi = groups(file.J, M.G);
  meshes(file, M.O, used, gi);
  glbMotion(M, file.J, (...a) => accessor(file, ...a), gi);
  pad(file);
  file.J.buffers.push({ byteLength: file.at });
  return glbPack(file.bin, file.J, file.at);
}
