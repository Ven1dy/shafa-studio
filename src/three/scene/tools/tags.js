/* Подписи групп в разобранном виде */
import { $ } from '../../../base/lib/dom.js';
import { LAY } from '../config.js';
import { mark } from '../input/select.js';
import { st } from '../render/stage.js';
import { state } from '../state.js';
import { px } from './tape.js';

// подписи групп в разобранном виде
const TB = {};

export function tags() {
  const w = st.clientWidth,
    sm = w <= 620,
    on = $('bTags').checked && state.bs > 0.5 && !state.sel && !state.cut && !state.tape;
  $('tags').hidden = !on;
  if (!on) return;
  const G = {};
  for (const m of state.items) {
    const l = m.userData.q.layer;
    if (!m.visible || !m.userData.q.n) continue;
    const g = G[l] || (G[l] = { n: 0, x: 0, y: -1e9, z: 0 }),
      p = m.position;
    g.n++;
    g.x += p.x;
    g.z += p.z;
    g.y = Math.max(g.y, p.y + m.userData.q.box[4] / 2);
  }
  const L = [];
  for (const [l] of LAY) {
    const g = G[l],
      el = TB[l];
    el.hidden = !g;
    if (!g) continue;
    const p = px(new THREE.Vector3(g.x / g.n, g.y + 40, g.z / g.n));
    L.push({ el, x: Math.max(70, Math.min(w - (sm ? 70 : 230), p[0])), y: Math.max(108, p[1]) });
  }
  const gap = sm ? 31 : 34;
  L.sort((a, c) => a.y - c.y);
  for (let i = 1; i < L.length; i++)
    for (let j = 0; j < i; j++) if (Math.abs(L[i].x - L[j].x) < 150 && L[i].y - L[j].y < gap) L[i].y = L[j].y + gap;
  const low = st.clientHeight - (sm ? 116 : 74);
  for (let i = L.length - 1; i >= 0; i--) {
    L[i].y = Math.min(L[i].y, low);
    for (let j = 0; j < i; j++) if (Math.abs(L[i].x - L[j].x) < 150 && L[i].y - L[j].y < gap) L[j].y = L[i].y - gap;
  }
  for (const q of L) q.el.style.transform = `translate(${q.x}px,${q.y}px) translate(-50%,-100%)`;
}

export function initTags() {
  $('tags').innerHTML = LAY.map(l => `<button data-l="${l[0]}">${l[1]}</button>`).join('');
  document.querySelectorAll('#tags button').forEach(x => (TB[x.dataset.l] = x));
  $('tags').onclick = e => {
    const l = e.target.dataset.l;
    if (l) {
      state.spin = 0;
      mark(
        state.items.filter(m => m.userData.q.layer === l),
        true,
      );
      state.onPick(null);
    }
  };
}
