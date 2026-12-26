/* Места хранения в 3D: объем выбранного места */
import { WC } from '../../../core/calc/index.js';
import { S } from '../render/stage.js';
import { state } from '../state.js';

const GAP = 3; // мм: грани объема не совпадают с гранями деталей

let glow; // куб со стороной 1 мм и его ребра, размер задается масштабом

export const placeOf = id => WC.places(state.b).find(p => p.id === id);

/* Границы места в координатах сцены. k - доля открытия ящика, без нее берется текущая */
export function bounds({ box: [x, y, d, w, h, t], move }, k) {
  const dx = move ? move.dir * move.dist * (k ?? state.cur[move.id] ?? 0) : 0;
  return new THREE.Box3(new THREE.Vector3(x + dx, y, -d - t), new THREE.Vector3(x + dx + w, y + h, -d));
}

/* Ставит объем на выбранное место. Вызывается в каждом кадре: ящик выезжает вместе с объемом */
export function showPlace() {
  const p = state.where && state.where.place;
  glow.visible = !!p;
  if (!p) return;
  const b = bounds(p);
  b.getCenter(glow.position);
  // ящик виден снаружи, проем - между деталями
  b.expandByScalar(p.move ? GAP : -GAP).getSize(glow.scale);
}

export function initWhereView() {
  const g = new THREE.BoxGeometry(1, 1, 1),
    color = new THREE.Color(0xffb765).convertSRGBToLinear();
  glow = new THREE.Mesh(
    g,
    new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity: 0.38,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
  );
  // ребра видны и через детали
  glow.add(
    new THREE.LineSegments(
      new THREE.EdgesGeometry(g),
      new THREE.LineBasicMaterial({ color, depthTest: false, transparent: true }),
    ),
  );
  glow.renderOrder = glow.children[0].renderOrder = 5;
  glow.visible = false;
  S.add(glow);
}
