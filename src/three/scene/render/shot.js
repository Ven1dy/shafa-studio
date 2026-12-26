/* Снимки: PNG для пользователя и кадры для альбома */
import { setCut } from '../tools/cut.js';
import { setEve, glow } from './light.js';
import { DS, SD } from './materials.js';
import { paint } from '../tools/paint.js';
import { stopAcc, PH } from './quality.js';
import { fill } from '../parts/rebuild.js';
import { shoot } from './render.js';
import { size } from './resize.js';
import { hl } from '../input/select.js';
import { st, R, C, tint, hidden, vis, S } from './stage.js';
import { settleSun } from '../sun/mode.js';
import { state } from '../state.js';
import { TG } from '../tools/tape.js';

/* Снимок PNG в повышенном разрешении */
export async function photo() {
  const w = st.clientWidth,
    h = st.clientHeight,
    k = Math.min(3, 2400 / w),
    pr = R.getPixelRatio();
  stopAcc();
  if (state.raf) cancelAnimationFrame(state.raf);
  state.raf = 0;
  state.hold = true;
  settleSun();
  try {
    R.setPixelRatio(1);
    R.setSize(Math.round(w * k), Math.round(h * k), false);
    if (PH && state.slow < 6) {
      PH.begin(Math.round(w * k), Math.round(h * k));
      for (let i = 0; i < 128; i++) {
        PH.sample(C);
        if (i % 8 === 7) await new Promise(y => setTimeout(y));
      }
      PH.present(1);
    } else shoot();
    return await new Promise(y => R.domElement.toBlob(y, 'image/png'));
  } finally {
    state.hold = false;
    R.setPixelRatio(pr);
    size();
  }
}

/* Ставит сцену в положение для снимка */
export function poseStage(w, h, o, v) {
  if (state.cut) setCut(null);
  if (state.ev || state.sky) {
    state.sky = null; // снимки альбома - в исходном свете
    setEve(0);
  }
  state.split = null;
  C.fov = 38;
  const led0 = state.led;
  state.led = false;
  glow();
  for (const k in tint) paint(k, null);
  state.xray = false;
  fill(false);
  hidden.clear();
  TG.visible = false;
  state.tape = null;
  state.fly = null;
  state.sel = null;
  state.ghost = false;
  state.boom = state.bs = o.boom || 0;
  state.lin = true;
  state.dis = 0;
  DS.set(state.rm, 0);
  SD.light(0);
  SD.g.visible = false;
  const ed0 = state.edit;
  state.edit = null;
  state.load = null;
  state.where = null;
  state.showDim = !!o.dim;
  state.showFurn = !!o.furn;
  state.view = v;
  for (const k in vis) vis[k] = true;
  for (const k in state.cur) state.cur[k] = 0;
  for (const k of o.open || []) state.cur[k] = 1;
  S.background = new THREE.Color(o.boom ? 0xf0ede8 : 0xd8d4cc);
  R.setPixelRatio(1);
  R.setSize(w, h, false);
  C.aspect = w / h;
  C.updateProjectionMatrix();
  C.position.set(...(o.cam || v[2]));
  C.lookAt(...(o.at || v[3]));
  return { led0, ed0 };
}

/* Выделяет детали на снимке */
export function pickParts(o) {
  const pk = o.pick ? state.items.filter(m => o.pick.includes(m.userData.q.id)) : null;
  if (pk && pk.length) {
    pk.forEach(m => {
      hl(m);
      [].concat(m.userData.hl).forEach(x => {
        x.map = null;
        x.color.set(0xd8465a).convertSRGBToLinear();
        x.emissiveIntensity = 0.08;
      });
    });
    state.sel = pk;
    state.ghost = true;
  }
  return pk;
}
