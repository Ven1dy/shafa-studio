/* Материалы, лампы и линии 3D-модели */
import { FX } from '../../../base/fx/index.js';
import { Mats } from '../../../view/mats/index.js';
import { FAST } from '../config.js';
import { draw } from './loop.js';
import { R, S } from './stage.js';

export let M;
export let LT;
export const day = {};
export let DS;
export let SD;
export let lamp;
export let lamp2;
export let ln;
export let lnG;
export let lnS;
export let gh;
export let lnX;
export const XM = {};
export const FM = {};
export let SM;
export let plane;
export let clipped;
export let root;

export function initMaterials() {
  M = Mats.make(R, () => draw());
  LT = Mats.setup(R, S, M, 3400);
  DS = FX.dissolve(M);
  SD = FX.studio(S);
  for (const k in M) if (M[k].isMaterial) day[k] = M[k].envMapIntensity;
  R.localClippingEnabled = true;
  lamp = new THREE.PointLight(0xffc58a, 0, 6500, 1.4);
  lamp2 = new THREE.PointLight(0xffb877, 0, 2600, 1.6);
  lamp.position.set(1750, 2380, 1900);
  lamp2.position.set(380, 980, 560);
  S.add(lamp, lamp2);
  ln = new THREE.LineBasicMaterial({ color: 0x1c1512, transparent: true, opacity: 0.38 });
  lnG = new THREE.LineBasicMaterial({ color: 0x55504a, transparent: true, opacity: 0.22 });
  lnS = new THREE.LineBasicMaterial({ color: 0xc4142b });
  gh = new THREE.MeshBasicMaterial({ color: 0xb9b2a8, transparent: true, opacity: 0.06, depthWrite: false });
  lnX = new THREE.LineBasicMaterial({
    color: 0x9fd4ff,
    transparent: true,
    opacity: 0.42,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  SM = new THREE.LineBasicMaterial({ color: 0xc4142b, depthTest: false });
  for (const [k, c] of [
    ['F', 0xd8b98c],
    ['B', 0x7f97b5],
    ['D', 0xb07a52],
    ['H', 0x8a9ab0],
    ['', 0x8a8a8a],
  ])
    XM[k] = new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: k ? 0.075 : 0.3, depthWrite: false });
  for (const k in FAST)
    FM[k] = new THREE.MeshBasicMaterial({ color: new THREE.Color(FAST[k][1]).convertSRGBToLinear() });
  plane = new THREE.Plane();
  clipped = [...'FBDH']
    .map(k => M[k])
    .concat(
      Object.keys(M)
        .filter(k => /^t\d/.test(k))
        .map(k => M[k]),
      M.black,
      M.steel,
      M.white,
      ln,
      lnG,
      lnS,
      lnX,
      gh,
      Object.values(XM),
      Object.values(FM),
    );
  root = new THREE.Group();
  S.add(root);
}
