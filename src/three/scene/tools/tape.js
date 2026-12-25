/* Рулетка: две точки с прилипанием */
import { WC } from '../../../core/calc/index.js';
import { $ } from '../../../base/lib/dom.js';
import { f1 } from '../../../base/lib/format.js';
import { SM, plane } from '../render/materials.js';
import { hitAt, cv } from '../input/pointer.js';
import { S, C, st } from '../render/stage.js';
import { state } from '../state.js';

export let TG;

const dot = () => {
  const m = new THREE.Mesh(
    new THREE.SphereGeometry(1, 14, 10),
    new THREE.MeshBasicMaterial({ color: 0xc4142b, depthTest: false, transparent: true }),
  );
  m.renderOrder = 21;
  m.visible = false;
  TG.add(m);
  return m;
};

let D3;
let TL;

export const px = v => {
  const p = v.clone().project(C);
  return [((p.x + 1) / 2) * st.clientWidth, ((1 - p.y) / 2) * st.clientHeight, p.z];
};

export function snap(e) {
  const h = hitAt(e, true);
  if (!h) return null;
  const u = h.object.userData;
  if (!u.q) return h.point.clone();
  const r = cv.getBoundingClientRect(),
    mx = e.clientX - r.left,
    my = e.clientY - r.top,
    dst = v => {
      const a = px(v);
      return Math.hypot(a[0] - mx, a[1] - my);
    };
  let best = null,
    bd = e.pointerType === 'touch' ? 30 : 17;
  const E = [];
  for (const x of WC.boxes(u.q)) {
    const p = [0, 1, 2, 3, 4, 5, 6, 7].map(i =>
      new THREE.Vector3(
        x[0] + (i & 1 ? x[3] : 0) - u.c[0],
        x[1] + (i & 2 ? x[4] : 0) - u.c[1],
        -(x[2] + (i & 4 ? x[5] : 0)) - u.c[2],
      ).applyMatrix4(h.object.matrixWorld),
    );
    for (const v of p) {
      if (state.cut && plane.distanceToPoint(v) < -0.5) continue;
      const d = dst(v);
      if (d < bd) {
        bd = d;
        best = v;
      }
    }
    for (const [a, c] of [
      [0, 1],
      [2, 3],
      [4, 5],
      [6, 7],
      [0, 2],
      [1, 3],
      [4, 6],
      [5, 7],
      [0, 4],
      [1, 5],
      [2, 6],
      [3, 7],
    ])
      E.push([p[a], p[c]]);
  }
  if (best) return best;
  bd = 11;
  for (const [a, c] of E) {
    const v = new THREE.Line3(a, c).closestPointToPoint(h.point, true, new THREE.Vector3());
    if (state.cut && plane.distanceToPoint(v) < -0.5) continue;
    const d = dst(v);
    if (d < bd) {
      bd = d;
      best = v;
    }
  }
  return best || h.point.clone();
}

export function tapeUI() {
  const L = $('tapeL');
  TG.visible = !!state.tape;
  if (!state.tape) {
    L.hidden = true;
    return;
  }
  const a = state.tape.p[0],
    c = state.tape.p[1] || state.tape.h;
  [a, state.tape.p[1], state.tape.h].forEach((v, i) => {
    D3[i].visible = !!v;
    if (v) {
      D3[i].position.copy(v);
      D3[i].scale.setScalar(C.position.distanceTo(v) * (i === 2 ? 0.004 : 0.0055));
    }
  });
  TL.visible = !!(a && c);
  L.hidden = !(a && c);
  if (!a || !c) return;
  TL.geometry.setFromPoints([a, c]);
  const d = c.clone().sub(a),
    s = px(a.clone().add(c).multiplyScalar(0.5));
  L.innerHTML = `<b>${f1(d.length())} мм</b><span>ширина ${f1(Math.abs(d.x))}, высота ${f1(Math.abs(d.y))}, глубина ${f1(Math.abs(d.z))}</span>`;
  L.style.left = Math.max(120, Math.min(st.clientWidth - 120, s[0])) + 'px';
  L.style.top = Math.max(0, Math.min(st.clientHeight - 20, s[1])) + 'px';
  L.style.translate = s[1] < 140 ? '-50% 14px' : '';
}

export function initTape() {
  /* рулетка: две точки, прилипание к углам и кромкам деталей */
  TG = new THREE.Group();
  D3 = [dot(), dot(), dot()];
  TL = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]), SM);
  TL.renderOrder = 20;
  TL.frustumCulled = false;
  TG.add(TL);
  TG.visible = false;
  S.add(TG);
}
