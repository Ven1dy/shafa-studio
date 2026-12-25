/* Примерка декора: только в 3D */
import { calm } from '../../../base/lib/dom.js';
import { cmpUI } from './compare.js';
import { draw } from '../render/loop.js';
import { M } from '../render/materials.js';
import { mark } from '../input/select.js';
import { tint } from '../render/stage.js';
import { state } from '../state.js';
import { Mats } from '../../../view/mats/index.js';

let pe;
let blank;
export const look = k => ({ map: M[k].map, bumpMap: M[k].bumpMap, bumpScale: M[k].bumpScale, color: M[k].color });
export const base = {}; // вид плит проекта без примерки

export function paint(k, v) {
  let q = base[k];
  if (v && v.img) {
    if (!v.t) {
      const t = (v.t = new THREE.Texture(v.img));
      t.wrapS = t.wrapT = THREE.MirroredRepeatWrapping;
      t.encoding = THREE.sRGBEncoding;
      t.anisotropy = 8;
      t.repeat.set(v.img.height / v.img.width, 1);
      t.needsUpdate = true;
    }
    q = { map: v.t, bumpMap: pe, bumpScale: 0, color: new THREE.Color(1, 1, 1) };
  } else if (v) q = { map: blank, bumpMap: pe, bumpScale: 0.25, color: new THREE.Color(v.color).convertSRGBToLinear() };
  Object.assign(M[k], q, { color: q.color.clone() });
  if (v) tint[k] = v;
  else delete tint[k];
}

// новые декоры проявляются шторкой справа налево
export function wear(o, quick) {
  const old = {};
  for (const k of ['F', 'B', 'D']) old[k] = look(k);
  for (const k in o) paint(k, o[k]);
  if (!(state.split && !state.split.auto)) state.split = quick || calm.matches ? null : { x: 1, old, auto: 1 };
  else if (!Object.keys(tint).length) state.split = null;
  if (state.sel) mark(state.sel, state.ghost);
  cmpUI();
  draw();
  state.onTool('cmp');
}

/* Вид плит после смены декоров в проекте. Примерка остается поверх */
export function rebase() {
  for (const k of ['F', 'B', 'D']) {
    const q = Mats.lookOf(M, k);
    base[k] = { ...q, map: q.map || blank, color: q.color.clone() };
    paint(k, tint[k]);
  }
}

export function initPaint() {
  pe = M.F.bumpMap;
  blank = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1, THREE.RGBAFormat);
  blank.encoding = THREE.sRGBEncoding;
  blank.wrapS = blank.wrapT = THREE.RepeatWrapping;
  blank.repeat.copy(pe.repeat);
  blank.needsUpdate = true;
  M.F.map = M.B.map = blank;
  rebase();
}
