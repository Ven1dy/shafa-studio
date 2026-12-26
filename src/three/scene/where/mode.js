/* Места хранения: вход, выход, выбор места */
import { $ } from '../../../base/lib/dom.js';
import { tip } from '../input/hover.js';
import { apply, mark } from '../input/select.js';
import { boomTo } from '../parts/boom.js';
import { sync } from '../parts/doors.js';
import { draw } from '../render/loop.js';
import { open, st, vis } from '../render/stage.js';
import { state } from '../state.js';
import { tool } from '../tools/tools.js';
import { walkOff } from '../tools/walk.js';
import { flyTo, overview } from './camera.js';
import { placeOf } from './view.js';

let before = null; // обстановка и ракурс до входа

const furniture = on => {
  state.showFurn = on;
  $('bFurn').setAttribute('aria-pressed', on);
};

export function whereOn(on) {
  tip(null);
  if (!on) {
    shut();
    state.where = null;
    st.classList.remove('where');
    // другой ракурс сам решает, показывать ли обстановку
    if (before && before.furn && before.view === state.view) furniture(true);
    before = null;
    sync();
    apply();
    draw();
    return;
  }
  walkOff();
  for (const k of ['cut', 'tape', 'xray']) if (state[k]) tool(k, false);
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
  for (const k of ['shelf', 'korpus', 'drawers', 'tumba', 'doors']) vis[k] = true;
  state.onLayer();
  state.where = { place: null };
  st.classList.add('where');
  open.n = false;
  open.dl = open.dr = true;
  sync();
  // мебель стоит перед нижними ящиками
  before = { furn: state.showFurn, view: state.view };
  furniture(false);
  apply();
  document.querySelectorAll('#views button').forEach(q => q.setAttribute('aria-pressed', false));
  overview();
}

// ящики закрываются, двери остаются как есть
const shut = () => {
  for (const id in open) if (/^(s|n$)/.test(id)) open[id] = false;
};

/* Выбирает место и открывает к нему доступ, остальные ящики закрываются. fly - камера подлетает */
export function toPlace(id, fly) {
  const p = state.where && placeOf(id);
  if (!p) return;
  state.where.place = p;
  shut();
  if (p.move) open[p.move.id] = true;
  if (p.kind !== 'stand') open.dl = open.dr = true;
  sync();
  if (fly) flyTo(p);
  draw();
  state.onPlace(p.id);
}

/* После пересчета у места другие размеры или его больше нет */
export function renewPlace() {
  const old = state.where && state.where.place;
  if (old) state.where.place = placeOf(old.id) || null;
}
