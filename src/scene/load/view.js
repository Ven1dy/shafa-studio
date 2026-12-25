/* Нагрузка: изогнутые полки, цвет показывает отношение прогиба к пределу */
import { $ } from '../../lib/dom.js';
import { f1 } from '../../lib/format.js';
import { ln, M, root } from '../materials.js';
import { state } from '../state.js';
import { Verify } from '../../verify/index.js';

const SCALE = 5; // во столько раз увеличен прогиб на модели
const WORD = ['Почти незаметно', 'Будет заметно', 'Сильно провиснет'];
const level = k => (k <= 1.001 ? 0 : k <= 2 ? 1 : 2);

export let bent; // группа изогнутых полок
let shades;

/* Сетка полки с прогибом и цветом по вершинам: зеленый 0, желтый - предел, красный - два предела */
function bend(s, w, h, d) {
  const nx = s.big ? 48 : 4,
    nz = s.big ? 10 : 24,
    g = new THREE.BoxGeometry(w, h, d, nx, 1, nz),
    p = g.attributes.position,
    colors = new Float32Array(p.count * 3),
    sag = (x, z) => (s.big ? s.at(x + w / 2, z + d / 2) : s.at(z + d / 2)),
    c = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    const v = sag(p.getX(i), p.getZ(i)),
      k = v / s.lim;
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

/* Перестраивает полки под state.load. Без нагрузки группа пустая */
export function bendShelves() {
  clear();
  if (!state.load) return;
  const list = Verify.shelves(state.b, state.load);
  for (const s of list) {
    const [x, y, d, w, h, t] = state.b.parts.find(q => q.id === s.id).box,
      { g, edge } = bend(s, w, h, t),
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
