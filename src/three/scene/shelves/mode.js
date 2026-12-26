/* Правка полок: вход, выход, камера */
import { $ } from '../../../base/lib/dom.js';
import { boomTo } from '../parts/boom.js';
import { to } from '../input/camera.js';
import { VIEWS } from '../config.js';
import { size } from '../render/resize.js';
import { mark, apply } from '../input/select.js';
import { drop } from './edit.js';
import { kSave } from './keys.js';
import { SV, edBuild, edBar } from './view.js';
import { st, vis, C } from '../render/stage.js';
import { state } from '../state.js';
import { tool } from '../tools/tools.js';
import { go } from '../input/views.js';
import { walkOff } from '../tools/walk.js';

export function shelfOn(on) {
  if (!on) {
    kSave();
    if (state.edit.drag) drop();
    state.edit = null;
    st.classList.remove('edit');
    SV.hidden = $('shbar').hidden = true;
    SV.innerHTML = '';
    size();
    go(VIEWS[2]);
    return;
  }
  walkOff();
  if (state.cut) tool('cut', false);
  if (state.tape) tool('tape', false);
  if (state.xray) tool('xray', false);
  if (state.split && !state.split.auto) tool('cmp', false);
  state.anim = null;
  state.spin = 0;
  if (state.boom) {
    boomTo(0);
    state.bs = 0;
  }
  state.from = null;
  mark(null);
  state.onPick(null);
  vis.shelf = vis.korpus = true;
  state.onLayer();
  state.edit = {
    S: state.b.p.S.map(l => l.slice()),
    both: String(state.b.p.S[0]) === String(state.b.p.S[1]),
    sel: [0, 0],
    hist: [],
    drag: null,
  };
  st.classList.add('edit');
  SV.hidden = $('shbar').hidden = false;
  size();
  apply();
  edCam();
  edBuild();
}

// на узком экране крупно видна одна сторона, на широком обе
function edCam() {
  const one = C.aspect < 0.85,
    s = state.edit.sel[0],
    x = one ? (s ? state.b.W - 300 : 300) : state.b.W / 2,
    y = one ? 1290 : 1500,
    d = (one ? Math.max(1620, 900 / C.aspect) : Math.max(1640, 1840 / C.aspect)) / 0.6887;
  $('shSide').hidden = !one;
  sideUI();
  to(new THREE.Vector3(x, y + 60, d - 18), new THREE.Vector3(x, y, -18));
}

const sideUI = () =>
  document
    .querySelectorAll('#shSide button')
    .forEach(q => q.setAttribute('aria-pressed', +q.dataset.sd === state.edit.sel[0]));

export function initShelvesMode() {
  $('shSide').onclick = e => {
    const s = e.target.dataset.sd;
    if (!s || !state.edit) return;
    kSave();
    state.edit.sel = [+s, Math.min(state.edit.sel[1], state.edit.S[+s].length - 1)];
    edCam();
    edBar();
  };
}
