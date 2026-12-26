/* Фотокачество: накопление кадров, пока камера стоит */
import { WC } from '../../../core/calc/index.js';
import { FX } from '../../../base/fx/index.js';
import { Photo } from '../../../base/photo/index.js';
import { draw } from './loop.js';
import { LT, ln, M, DS, day } from './materials.js';
import { shoot } from './render.js';
import { S, R, st, C } from './stage.js';
import { shakeBeam } from '../sun/beam.js';
import { skyTint } from '../sun/sky.js';
import { state } from '../state.js';

let nb;
let nm;

export function shell() {
  nb.children.forEach(m => m.geometry.dispose());
  nb.clear();
  const W = state.b.W,
    H = state.b.p.H + 5,
    D = WC.DEEP;
  for (const q of [
    [-31, 0, -D, 30, H, D],
    [W + 1, 0, -D, 30, H, D],
    [0, 0, -D - 30, W, H, 30],
    [0, H, -D, W, 30, D],
    [0, -31, -D, W, 30, D],
  ]) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(q[3], q[4], q[5]), nm);
    m.position.set(q[0] + q[3] / 2, q[1] + q[4] / 2, q[2] + q[5] / 2);
    m.castShadow = true;
    nb.add(m);
  }
}

export let PH;
let ar = 0;
let at = 0;
const FROM = 16;
const NS = innerWidth < 760 ? 64 : 160;

export function stopAcc() {
  if (ar) cancelAnimationFrame(ar);
  ar = 0;
  state.acc = 0;
}

export function startAcc() {
  if (!PH || state.slow > 5 || state.tape || state.hold || (state.split && state.split.auto) || !st.clientWidth) return;
  const v = R.getDrawingBufferSize(new THREE.Vector2()),
    k = Math.min(1, Math.sqrt(3.4e6 / (v.x * v.y)));
  PH.begin(v.x * k, v.y * k);
  at = 0;
  ar = requestAnimationFrame(more1);
}

function more1(t) {
  ar = 0;
  if (!st.clientWidth) return;
  if (at && state.acc > 2 && state.acc < 12) {
    if (t - at > 110 && t - at < 800) {
      if (++state.slow > 5) {
        draw();
        return;
      }
    }
  }
  at = t;
  PH.sample(C);
  state.acc++;
  if (state.acc >= FROM) {
    const a = Math.min(1, (state.acc - FROM + 1) / 36);
    if (a < 1) shoot();
    PH.present(a * a * (3 - 2 * a));
  }
  if (state.acc < NS) ar = requestAnimationFrame(more1);
}

export function initQuality() {
  /* фотокачество: свет купола и солнца в разных положениях, доля общего фона при этом меньше */
  nb = new THREE.Group();
  nm = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false });
  S.add(nb);
  nb.visible = false;
  const P0 = LT.sun.position.clone();
  const K1 = Photo.K;
  const warm = new THREE.Color(0xfff0e0);
  const white = LT.sun.color.clone();
  PH = Photo(R, {
    shoot,
    light(i) {
      const s = LT.sun,
        si = s.intensity,
        hi = LT.hemi.intensity,
        lo = ln.opacity,
        d = Photo.dir(i),
        k = 1 - 0.78 * FX.ez(state.ev),
        color = s.color.clone(),
        still = shakeBeam(d),
        was = [];
      if (i % 4 === 0) {
        s.position.set(P0.x + (d[3] - 0.5) * 2600, P0.y + (d[4] - 0.5) * 2200, P0.z + d[0] * 900);
        s.intensity = si * 4;
      } else {
        s.position.set(d[0], d[1], d[2]).multiplyScalar(7500).add(s.target.position);
        s.intensity = ((K1.dome * 4) / 3) * k * (d[1] < 0 ? 0.62 : 1.15);
        skyTint(s.color.copy(d[1] < 0 ? warm : white));
      }
      for (const m of [M, DS.M])
        for (const q in day)
          if (m === M || DS.mats.includes(q)) {
            was.push([m[q], m[q].envMapIntensity]);
            m[q].envMapIntensity *= 1 - K1.env;
          }
      LT.hemi.intensity *= 1 - K1.env;
      ln.opacity = 0.14;
      nb.visible = state.rm.all.visible;
      return () => {
        s.position.copy(P0);
        s.intensity = si;
        s.color.copy(color);
        still();
        LT.hemi.intensity = hi;
        ln.opacity = lo;
        nb.visible = false;
        was.forEach(q => (q[0].envMapIntensity = q[1]));
      };
    },
  });
}
