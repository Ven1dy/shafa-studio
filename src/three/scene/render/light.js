/* Вечерний свет и подсветка внутри шкафа */
import { FX } from '../../../base/fx/index.js';
import { LT, lamp, lamp2, day, M, DS, root } from './materials.js';
import { bg } from './resize.js';
import { S } from './stage.js';
import { skyLight, skyPart } from '../sun/sky.js';
import { state } from '../state.js';

export function setEve(v) {
  state.ev = v;
  const e = FX.ez(v);
  LT.sun.intensity = 0.3 - 0.27 * e;
  LT.hemi.intensity = 0.2 - 0.15 * e;
  lamp.intensity = 0.62 * e;
  lamp2.intensity = 0.5 * e;
  for (const k in day) {
    M[k].envMapIntensity = day[k] * (1 - 0.78 * e) * skyPart();
    if (DS.mats.includes(k)) DS.M[k].envMapIntensity = M[k].envMapIntensity;
  }
  skyLight(e);
  bg();
}

let lm1;
let LC;
let L2;

export function strips() {
  if (state.ledG) {
    state.ledG.children.forEach(m => m.geometry.dispose());
    root.remove(state.ledG);
  }
  state.ledG = new THREE.Group();
  let len = 0;
  for (const q of state.b.parts) {
    const [x, y, d, w, , t] = q.box;
    // под полкой у пола ленты нет
    if (q.code === 'sh' || (q.code === 'sn' && y > 100)) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(10, 5, t - 30), lm1);
      m.position.set(x < state.b.W / 2 ? x + w - 16 : x + 16, y - 3, -(d + t / 2));
      state.ledG.add(m);
      len += t;
    }
    if (q.code === 'p2') {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w - 30, 5, 10), lm1);
      m.position.set(x + w / 2, y - 3, -(d + 30)); // за царгой, она занимает первые 18 мм
      state.ledG.add(m);
      len += w;
    }
  }
  state.ledG.len = len / 1000;
  L2.forEach((l, i) => l.position.set(state.b.W / 2, i ? 1650 : 950, -470));
  root.add(state.ledG);
}

export function glow() {
  const k =
    state.led && !state.load && !state.boom && !state.xray && !(state.sel && state.ghost)
      ? state.b.p.doors
        ? Math.max(state.cur.dl || 0, state.cur.dr || 0)
        : 1
      : 0;
  state.ledG.visible = state.led && !state.load && !state.boom && !state.xray && !(state.edit && state.edit.drag);
  lm1.color.copy(LC[0]).lerp(LC[1], k).convertSRGBToLinear();
  L2.forEach(l => (l.intensity = k * (0.34 + 0.26 * FX.ez(state.ev))));
}

export function initLight() {
  /* подсветка внутри: ленты под полками, горит при открытых дверях */
  lm1 = new THREE.MeshBasicMaterial({ color: 0x2a2622 });
  LC = [new THREE.Color(0x2a2622), new THREE.Color(0xffe2b0)];
  L2 = [-1, 1].map(() => {
    const l = new THREE.PointLight(0xffcf94, 0, 2300, 1.5);
    S.add(l);
    return l;
  });
}
