/* Комната по фото: стены, пол, потолок, мебель */
import { WC } from '../../core/calc/index.js';
import { round, strip, blob } from './geometry.js';

/* Кровать, дверь, выключатели, кондиционер */
function addFurniture(M, W, furn) {
  const add = (g, m, x, y, z, ry) => {
      const q = new THREE.Mesh(g, m);
      q.position.set(x, y, z);
      if (ry) q.rotation.y = ry;
      q.castShadow = q.receiveShadow = true;
      furn.add(q);
    },
    bx = (w, h, d, m, x, y, z) => add(new THREE.BoxGeometry(w, h, d), m, x + w / 2, y + h / 2, z + d / 2);
  const z0 = 727 + 60,
    bw = 1600; // кровать изголовьем к средней панели
  add(round(2030, 270, bw, 50), M.cloth, 130 + 1015, 195, z0 + bw / 2);
  add(round(2010, 190, bw - 10, 80), M.cloth, 130 + 1005, 415, z0 + bw / 2);
  add(round(110, 1010, bw + 20, 50), M.cloth, 78, 525, z0 + bw / 2);
  for (const k of [0.27, 0.73]) {
    const q = new THREE.Mesh(round(170, 460, 680, 80), M.white);
    q.position.set(270, 660, z0 + bw * k);
    q.rotation.z = 0.42;
    q.castShadow = q.receiveShadow = true;
    furn.add(q);
  }
  const dx = W + 290;
  bx(80, 2130, 24, M.door, dx, 0, 0);
  bx(80, 2130, 24, M.door, dx + 800, 0, 0);
  bx(720, 80, 24, M.door, dx + 80, 2050, 0);
  bx(712, 2042, 10, M.door, dx + 84, 4, 0);
  bx(712, 5, 3, M.black, dx + 84, 1010, 10);
  bx(120, 12, 40, M.black, dx + 100, 1030, 10);
  bx(82, 150, 9, M.white, W + 110, 1000, 0);
  bx(82, 82, 9, M.white, W + 110, 300, 0);
  add(round(840, 290, 200, 40), M.white, W + 760, 2400, 100);
  bx(700, 18, 6, M.black, W + 410, 2290, 196);
  return { z0, bw };
}

/* Мягкое затемнение в углах комнаты и под кроватью */
function addShade({ W, LP, H, XR, all, furn, P, z0, bw }) {
  // мягкое затемнение в углах комнаты и под кроватью
  const sh = strip(),
    W2 = 420,
    low = (w, x, z, ry, y, a) => {
      const m = new THREE.MeshBasicMaterial({ map: sh, transparent: true, depthWrite: false, opacity: a }),
        q = new THREE.Mesh(new THREE.PlaneGeometry(w, W2), m);
      q.rotation.order = 'YXZ';
      q.rotation.set(-P, ry, 0);
      q.position.set(x, y, z);
      q.renderOrder = 1;
      return q;
    };
  const ring = (y, a, up) => {
    const t = [
      [XR - W, (XR + W) / 2, W2 / 2, 0],
      [W, W / 2, W2 / 2, 0],
      [LP, W2 / 2, LP / 2, P],
      [LP, XR - W2 / 2, LP / 2, -P],
      [XR, XR / 2, LP - W2 / 2, Math.PI],
    ];
    for (const [w, x, z, r] of t) {
      const q = low(w, x, z, r, y, a);
      if (up) {
        q.rotation.x = P;
        q.rotation.y += Math.PI;
      }
      all.add(q);
    }
  };
  ring(0.5, 0.5);
  ring(H - 1.5, 0.55, true);
  const bed = new THREE.Mesh(
    new THREE.PlaneGeometry(2500, bw + 460),
    new THREE.MeshBasicMaterial({ map: blob(), transparent: true, depthWrite: false, opacity: 0.62 }),
  );
  bed.rotation.x = -P;
  bed.position.set(1150, 1, z0 + bw / 2);
  bed.renderOrder = 1;
  furn.add(bed);
}

/* Комната по фото: стены, ламинат, бетонный потолок; furn - кровать, дверь, кондиционер (размеры на глаз) */
export function room(b, M) {
  const W = b.W,
    LP = b.LP,
    H = b.p.H + 5,
    D = WC.DEEP,
    XR = W + 1250,
    all = new THREE.Group(),
    furn = new THREE.Group();
  const pl = (w, h, x, y, z, rx, ry, m, s) => {
      const g = new THREE.PlaneGeometry(w, h);
      if (s) {
        const u = g.attributes.uv;
        for (let i = 0; i < u.count; i++) u.setXY(i, (u.getX(i) * w) / s, (u.getY(i) * h) / s);
      }
      const q = new THREE.Mesh(g, m);
      q.position.set(x, y, z);
      q.rotation.set(rx, ry, 0);
      q.receiveShadow = true;
      all.add(q);
      return q;
    },
    P = Math.PI / 2;
  pl(LP + D, H, -1, H / 2, (LP - D) / 2, 0, P, M.wall);
  pl(W + 2, H, W / 2, H / 2, -D, 0, 0, M.wall);
  pl(D, H, W + 1, H / 2, -D / 2, 0, -P, M.wall);
  pl(XR - W, H, (XR + W) / 2 + 1, H / 2, 0, 0, 0, M.wall);
  pl(LP, H, XR, H / 2, LP / 2, 0, -P, M.wall);
  pl(XR, H, XR / 2, H / 2, LP, 0, Math.PI, M.wall);
  pl(XR, LP + D, XR / 2, -1, (LP - D) / 2, -P, 0, M.floor, 1200);
  pl(XR, LP + D, XR / 2, H, (LP - D) / 2, P, 0, M.ceil, 2400);
  const { z0, bw } = addFurniture(M, W, furn);
  addShade({ W, LP, H, XR, all, furn, P, z0, bw });
  all.add(furn);
  return { all, furn };
}
