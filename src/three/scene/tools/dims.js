/* Размерные линии */
import { wipe } from '../parts/place.js';
import { S } from '../render/stage.js';
import { state } from '../state.js';

/* Подпись размера t посередине отрезка p-q: число на белой плашке */
function label(p, q, t) {
  const c = document.createElement('canvas'),
    x = c.getContext('2d');
  c.width = 256;
  c.height = 96;
  x.fillStyle = '#fff';
  x.fillRect(0, 0, 256, 96);
  x.fillStyle = '#a80f22';
  x.font = '600 64px "Golos Text",sans-serif';
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  x.fillText(String(t).replace('.', ','), 128, 52);
  const tx = new THREE.CanvasTexture(c);
  tx.encoding = THREE.sRGBEncoding;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tx, depthTest: false }));
  s.scale.set(290, 109, 1);
  s.position.set((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2);
  s.renderOrder = 10;
  return s;
}

/* Размер: отрезок p-q, точки на концах и подпись t. only - размер виден только в ракурсах сверху и сзади */
function dimension(materials, p, q, t, only) {
  const g = new THREE.Group();
  g.userData.only = only;
  const l = new THREE.Line(
    new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(...p), new THREE.Vector3(...q)]),
    materials.line,
  );
  l.renderOrder = 9;
  g.add(l);
  for (const e of [p, q]) {
    const k = new THREE.Mesh(new THREE.SphereGeometry(9, 8, 8), materials.dot);
    k.position.set(...e);
    k.renderOrder = 9;
    g.add(k);
  }
  g.add(label(p, q, t));
  return g;
}

export function mkDims() {
  if (state.dims) {
    wipe(state.dims, true);
    S.remove(state.dims);
  }
  state.dims = new THREE.Group();
  const W = state.b.W,
    H = state.b.p.H,
    LP = state.b.LP,
    materials = {
      line: new THREE.LineBasicMaterial({ color: 0xc4142b, depthTest: false }),
      dot: new THREE.MeshBasicMaterial({ color: 0xc4142b, depthTest: false }),
    };
  const d = (p, q, t, only) => state.dims.add(dimension(materials, p, q, t, only));
  d([0, H - 60, 30], [W, H - 60, 30], W);
  d([W + 90, 0, 30], [W + 90, 2100, 30], 2100);
  d([W + 90, 2100, 30], [W + 90, H, 30], H - 2100);
  d([400, 1500, 40], [W - 400, 1500, 40], W - 800);
  d([0, 1700, 40], [400, 1700, 40], 400);
  d([W - 400, 1700, 40], [W, 1700, 40], 400);
  d([40, 1290, 0], [40, 1290, 727], 727);
  d([40, 1290, 727], [40, 1290, 2445], 1718);
  d([40, 1290, 2445], [40, 1290, LP], state.b.p.P);
  d([60, 0, LP - 60], [60, 1200, LP - 60], 1200);
  d([360, 0, 400], [360, 350, 400], 350);
  d([W - 20, H + 60, -590], [W - 20, H + 60, -1120], 530, 1);
  d([W - 20, H + 60, 0], [W - 20, H + 60, -590], 590, 1);
  S.add(state.dims);
}
