/* Общее для подробного раскроя и сверления */
import { one, lab, K } from '../scene.js';
import { state } from '../state.js';
import { PI } from '../timeline.js';

export const wipe = () => {
  if (!state.O) return;
  if (state.O.bd) state.O.bd.dispose();
  one.traverse(o => {
    if (o.geometry && o.userData.own) o.geometry.dispose();
    if (o.userData.tx) {
      o.material.map.dispose();
      o.material.dispose();
    }
  });
  one.clear();
  state.O = null;
};

export const own = m => {
  m.userData.own = 1;
  return m;
};

export const only = () => {
  lab.visible = K.root.visible = K.pins.visible = false;
  one.visible = true;
  K.mood(1, 0, 0.2, 0.72);
  K.SD.ring(0);
  K.SD.glass(0.3);
  K.shadow(3000);
};

export const plate = (txt, w, h) => {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 96;
  const x = c.getContext('2d');
  x.font = '600 76px "Golos Text",sans-serif';
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  x.fillStyle = '#fff';
  x.strokeStyle = '#151617';
  x.lineWidth = 14;
  x.lineJoin = 'round';
  x.strokeText(txt, 128, 52);
  x.fillText(txt, 128, 52);
  const tx = new THREE.CanvasTexture(c);
  tx.encoding = THREE.sRGBEncoding;
  const m = own(
    new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false }),
    ),
  );
  m.userData.tx = 1;
  m.rotation.x = -PI / 2;
  return m;
};
