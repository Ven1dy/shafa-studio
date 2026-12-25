/* Нагрузка: изогнутые полки, цвет показывает отношение прогиба к пределу */
import { $ } from '../../../base/lib/dom.js';
import { f1 } from '../../../base/lib/format.js';
import { ln, M, root } from '../render/materials.js';
import { state } from '../state.js';
import { Verify } from '../../../core/verify/index.js';

const SCALE = 5; // во столько раз увеличен прогиб на модели
const WORD = ['Почти незаметно', 'Будет заметно', 'Сильно провиснет'];
const level = k => (k <= 1.001 ? 0 : k <= 2 ? 1 : 2);

export let bent; // группа изогнутых полок
let shades;

/* Сетка детали с прогибом и цветом по вершинам: зеленый 0, желтый - предел, красный - два предела.
   sag(x, z) - прогиб в мм, начало координат в центре детали, lim - предел, nx и nz - число делений */
function bend([, , , w, h, d], sag, lim, nx, nz) {
  const g = new THREE.BoxGeometry(w, h, d, nx, 1, nz),
    p = g.attributes.position,
    colors = new Float32Array(p.count * 3),
    c = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    const v = sag(p.getX(i), p.getZ(i)),
      k = v / lim;
    p.setY(i, p.getY(i) - v * SCALE);
    if (k < 1) c.copy(shades[0]).lerp(shades[1], Math.max(0, k));
    else c.copy(shades[1]).lerp(shades[2], Math.min(1, k - 1));
    c.toArray(colors, i * 3);
  }
  g.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  g.computeVertexNormals();
  const edge = [];
  for (const z of [-d / 2, d / 2])
    for (const y of [-h / 2, h / 2])
      for (let i = 0; i < nx; i++)
        for (const j of [i, i + 1]) {
          const x = (w * j) / nx - w / 2;
          edge.push(x, y - SCALE * sag(x, z), z);
        }
  return { g, edge };
}

function clear() {
  bent.children.forEach(m => {
    m.geometry.dispose();
    m.material.dispose();
    m.children[0].geometry.dispose();
  });
  bent.clear();
}

function report(id, s, kg) {
  const k = level(s.k);
  $(id + 'v').textContent = kg + ' кг';
  $(id + 't').dataset.k = k;
  $(id + 't').innerHTML =
    `<b>${WORD[k]}</b> Сразу ${f1(s.now)} мм, со временем до ${f1(s.late)} мм. До ${s.max} кг прогиб в пределах ${f1(s.lim)} мм.`;
}

function put(box, sag, lim, nx, nz) {
  const [x, y, d, w, h, t] = box,
    { g, edge } = bend(box, sag, lim, nx, nz),
    m = new THREE.Mesh(
      g,
      new THREE.MeshStandardMaterial({
        vertexColors: true,
        roughness: 0.6,
        envMap: M.F.envMap,
        envMapIntensity: 0.5,
      }),
    );
  m.position.set(x + w / 2, y + h / 2, -(d + t / 2));
  m.castShadow = m.receiveShadow = true;
  m.add(
    new THREE.LineSegments(
      new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(edge, 3)),
      ln,
    ),
  );
  bent.add(m);
}

/* Длинная полка и царга под ней: царга повторяет прогиб передней кромки */
function putLong(s, box) {
  const [, , , w, , d] = box,
    front = state.b.parts.find(q => q.code === 'cf');
  put(box, (x, z) => s.at(x + w / 2, z + d / 2), s.lim, 48, 10);
  if (state.load.rib) put(front.box, x => s.at(x + w / 2, d), s.lim, 48, 1);
}

/* Перестраивает полки под state.load. Без нагрузки группа пустая */
export function bendShelves() {
  clear();
  if (!state.load) return;
  const list = Verify.shelves(state.b, state.load);
  for (const s of list) {
    const { box } = state.b.parts.find(q => q.id === s.id),
      depth = box[5];
    if (s.big) putLong(s, box);
    else put(box, (x, z) => s.at(z + depth / 2), s.lim, 4, 24);
  }
  report(
    'ldA',
    list.find(s => !s.big),
    state.load.kg,
  );
  report(
    'ldB',
    list.find(s => s.big),
    state.load.on2,
  );
}

export function initLoadView() {
  shades = [0x3f9a62, 0xe0a02c, 0xcf3345].map(c => new THREE.Color(c).convertSRGBToLinear());
  bent = new THREE.Group();
  root.add(bent);
}
