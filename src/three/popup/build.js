/* Сцена объемной модели над альбомом */
import { Mats } from '../../view/mats/index.js';
import { draw } from './draw.js';

export const PER = 2600;
const cl = (x, a, z) => Math.max(a, Math.min(z, x));

export const ez = x => {
  x = cl(x, 0, 1);
  return x * x * (3 - 2 * x);
};

export function build() {
  const R = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  R.setClearColor(0, 0);
  R.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  R.domElement.className = 'pop';
  R.domElement.setAttribute('aria-hidden', true);
  const S = new THREE.Scene(),
    C = new THREE.PerspectiveCamera(30, 1, 200, 90000),
    M = Mats.make(R, () => draw()),
    L = Mats.setup(R, S, M, 2700),
    root = new THREE.Group(),
    hub = new THREE.Group();
  L.sun.position.set(-2600, 5200, 3400);
  L.sun.target.position.set(0, 700, 0);
  L.sun.intensity = 0.55;
  L.hemi.intensity = 0.3;
  hub.add(root);
  S.add(hub);
  root.position.set(-826, 0, -330);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShadowMaterial({ opacity: 0.42 }));
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  S.add(floor);
  const line = (c, o) => new THREE.LineBasicMaterial({ color: c, transparent: true, opacity: o }),
    ln = line(0x1c1512, 0.4),
    hot = line(0xff7a1a, 1),
    dim = line(0x4a4640, 0.2),
    ghost = new THREE.MeshBasicMaterial({ color: 0x9b958c, transparent: true, opacity: 0.07, depthWrite: false }),
    cut = new THREE.Plane(new THREE.Vector3(0, -1, 0), 1e5);
  for (const k of 'FBDH') {
    M[k].side = THREE.DoubleSide;
    M[k].shadowSide = THREE.BackSide;
  }
  R.clippingPlanes = [cut];
  for (const m of [ghost]) {
    const o = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), m);
    o.scale.setScalar(0.001);
    hub.add(o);
  } // все шейдеры собираются сразу, без рывка на сечении
  return {
    R,
    S,
    C,
    M,
    root,
    hub,
    floor,
    ln,
    hot,
    dim,
    ghost,
    cut,
    items: [],
    open: {},
    cur: {},
    want: { ids: null, step: -1, clip: 0, open: false },
    clip: 3200,
    mark: 0,
    rise: 0,
    rot: 0,
    pose: null,
    raf: 0,
  };
}
