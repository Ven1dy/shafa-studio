/* Рендер, свет и материалы анимации */
import { out } from './camera.js';
import { HEX } from '../config.js';
import { state } from '../state.js';
import { FX } from '../../../base/fx/index.js';
import { $ } from '../../../base/lib/dom.js';
import { Mats } from '../../../view/mats/index.js';

const st = $('f3d');
export let R;
export let S;
export let C;
export let O;
export let M;
let LT;
export let DS;
export let SD;
export let P;
let lamp;
let lamp2;
let night;
const day = {};
export let kd = 0;

// настроение: d - комната растворена, ev - вечерний свет
export function mood(d, ev, rim, env) {
  kd = d;
  DS.set(state.rm, d);
  SD.light(d * (rim === undefined ? 1 : rim));
  env = env || 1;
  LT.sun.intensity = 0.3 - 0.27 * ev;
  LT.hemi.intensity = 0.2 - 0.15 * ev;
  lamp.intensity = 0.62 * ev;
  lamp2.intensity = 0.5 * ev;
  for (const k in day) {
    M[k].envMapIntensity = day[k] * (1 - 0.78 * ev) * env;
    if (DS.mats.includes(k)) DS.M[k].envMapIntensity = M[k].envMapIntensity;
  }
  S.background = state.dayBg.clone().lerp(night, FX.ez(d));
}

export function shadow(w) {
  const c = LT.sun.shadow.camera;
  if (c.right === w) return;
  Object.assign(c, { left: -w, right: w, top: w, bottom: -w });
  c.updateProjectionMatrix();
}

export let ln;
export const FM = {};
export let root;
export let pins;

export function initStage() {
  if (!window.THREE) return false;
  try {
    R = new THREE.WebGLRenderer({ antialias: true });
  } catch (e) {
    return false;
  }
  st.append(R.domElement);
  R.setPixelRatio(Math.min(devicePixelRatio, 2));
  R.outputEncoding = THREE.sRGBEncoding;
  R.shadowMap.enabled = true;
  R.shadowMap.type = THREE.PCFSoftShadowMap;
  S = new THREE.Scene();
  C = new THREE.PerspectiveCamera(38, 1, 50, 30000);
  O = new THREE.OrbitControls(C, R.domElement);
  O.enableDamping = false;
  O.minDistance = 300;
  O.maxDistance = 16000;
  M = Mats.make(R, () => {
    if (!state.playing) out();
  });
  LT = Mats.setup(R, S, M, 4200);
  DS = FX.dissolve(M);
  SD = FX.studio(S, 13000);
  P = FX.points(7000);
  S.add(P.m);
  lamp = new THREE.PointLight(0xffc58a, 0, 6500, 1.4);
  lamp2 = new THREE.PointLight(0xffb877, 0, 2600, 1.6);
  night = new THREE.Color(FX.BG);
  state.dayBg = new THREE.Color(0xd8d4cc);
  lamp.position.set(1750, 2380, 1900);
  lamp2.position.set(380, 980, 560);
  S.add(lamp, lamp2);
  for (const k in M) if (M[k].isMaterial) day[k] = M[k].envMapIntensity;
  ln = new THREE.LineBasicMaterial({ color: 0x1c1512, transparent: true, opacity: 0.45 });
  for (const k in HEX)
    FM[k] = new THREE.MeshLambertMaterial({ color: HEX[k], emissive: HEX[k], emissiveIntensity: 0.55 });
  root = new THREE.Group();
  pins = new THREE.Group();
  S.add(root, pins);
  state.rm = { all: new THREE.Group(), furn: new THREE.Group() };
  O.addEventListener('start', () => (state.user = true));
  O.addEventListener('change', () => {
    if (!state.playing && !state.busy) out();
  });
}
