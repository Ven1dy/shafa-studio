/* Объемная модель над раскрытым альбомом. Камера повторяет CSS-перспективу книги, поэтому шкаф стоит на странице. */
window.Popup = (() => {
const T = window.THREE, PER = 2600, cl = (x, a, z) => Math.max(a, Math.min(z, x)), ez = x => { x = cl(x, 0, 1); return x * x * (3 - 2 * x); }, calm = matchMedia('(prefers-reduced-motion:reduce)');
let X = null, dead = false;

function build() {
  const R = new T.WebGLRenderer({ antialias: true, alpha: true }); R.setClearColor(0, 0); R.setPixelRatio(Math.min(devicePixelRatio, 1.5)); R.domElement.className = 'pop'; R.domElement.setAttribute('aria-hidden', true);
  const S = new T.Scene(), C = new T.PerspectiveCamera(30, 1, 200, 90000), M = Mats.make(R, () => draw()), L = Mats.setup(R, S, M, 2700), root = new T.Group(), hub = new T.Group();
  L.sun.position.set(-2600, 5200, 3400); L.sun.target.position.set(0, 700, 0); L.sun.intensity = .55; L.hemi.intensity = .3; hub.add(root); S.add(hub); root.position.set(-826, 0, -330);
  const floor = new T.Mesh(new T.PlaneGeometry(1, 1), new T.ShadowMaterial({ opacity: .42 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; S.add(floor);
  const line = (c, o) => new T.LineBasicMaterial({ color: c, transparent: true, opacity: o }), ln = line(0x1c1512, .4), hot = line(0xff7a1a, 1), dim = line(0x4a4640, .2), ghost = new T.MeshBasicMaterial({ color: 0x9b958c, transparent: true, opacity: .07, depthWrite: false }), cut = new T.Plane(new T.Vector3(0, -1, 0), 1e5);
  for (const k of 'FBDH') { M[k].side = T.DoubleSide; M[k].shadowSide = T.BackSide; } R.clippingPlanes = [cut]; for (const m of [ghost]) { const o = new T.Mesh(new T.BoxGeometry(1, 1, 1), m); o.scale.setScalar(.001); hub.add(o); } // все шейдеры собираются сразу, без рывка на сечении
  return { R, S, C, M, root, hub, floor, ln, hot, dim, ghost, cut, items: [], open: {}, cur: {}, want: { ids: null, step: -1, clip: 0, open: false }, clip: 3200, mark: 0, rise: 0, rot: 0, pose: null, raf: 0 };
}
const boxMat = q => { if (q.mat !== 'D') return X.M[q.mat]; const t = ['x', 'y', 'd'].findIndex(a => !q.ax.includes(a)); return [0, 0, 1, 1, 2, 2].map(i => i === t || q.layer !== 'panel' ? X.M.D : X.M.black); };

function set(b) { // детали из расчета, тот же набор, что в 3D-модели
  X.items.forEach(m => { m.geometry.dispose(); m.children[0].geometry.dispose(); X.root.remove(m); }); X.items = []; X.b = b;
  const put = (q, mt) => { const { g, c } = Mats.geo(q), m = new T.Mesh(g, mt); m.castShadow = m.receiveShadow = true; m.add(new T.LineSegments(new T.EdgesGeometry(g), X.ln)); m.userData = { q, c, mt, on: 1, at: q.n ? Film.STEPS.findIndex(s => s.add && s.add[q.code]) : -1 }; X.items.push(m); X.root.add(m); };
  b.parts.forEach(q => put(q, boxMat(q)));
  const K = { handle: ['doors', 'black'], leg: ['korpus', 'black'], bar: ['korpus', 'steel'] }; for (const e of b.m.extra) if (K[e.k]) put({ box: e.box, layer: K[e.k][0], move: e.move, mat: '', n: 0, id: -1 }, X.M[K[e.k][1]]);
  const door = Film.STEPS.findIndex(s => s.add && s.add.door); X.items.forEach(m => { const u = m.userData; if (!u.q.n) u.at = u.q.layer === 'doors' ? door : 0; }); dress();
}
/* Что показывать для разворота: ids - выделенные детали, step - собрано до шага, clip - высота сечения, open - двери и ящики открыты */
function ctx(w) { if (!X) return; X.want = Object.assign({ ids: null, step: -1, from: -1, clip: 0, open: false }, w); dress(); tick(); }
function dress() {
  const w = X.want; for (const m of X.items) { const u = m.userData, sel = X.mark ? u.q.n === X.mark : w.ids ? w.ids.has(u.q.id) : w.step >= 0 && u.at >= w.from && u.at <= w.step, faded = (X.mark || w.ids) && !sel;
    m.material = faded ? X.ghost : u.mt; m.children[0].material = sel ? X.hot : faded ? X.dim : X.ln; m.castShadow = !faded; u.to = w.step < 0 || u.at <= w.step ? 1 : 0; }
}
function tick() { // плавный переход к новому состоянию
  if (!X || X.raf || !X.live) return; let last = 0; const step = now => { X.raf = 0; if (!X.live) return; const dt = Math.min(.05, last ? (now - last) / 1000 : .016), k = calm.matches ? 1 : 1 - Math.exp(-dt * 8); last = now; let more = false;
    const go = (o, f, t, e) => { if (Math.abs(o[f] - t) < e) { o[f] = t; return; } o[f] += (t - o[f]) * k; more = true; };
    X.items.forEach(m => go(m.userData, 'on', m.userData.to, .004)); const w = X.want, mv = new Set(X.items.map(m => m.userData.q.move && m.userData.q.move.id).filter(Boolean)); mv.forEach(id => { X.cur[id] = X.cur[id] || 0; go(X.cur, id, w.open ? 1 : 0, .004); }); go(X, 'clip', w.clip || 3200, 2); if (X.rotTo !== null) { go(X, 'rot', X.rotTo, .002); if (X.rot === X.rotTo) X.rotTo = null; }
    draw(); if (more) X.raf = requestAnimationFrame(step); }; X.raf = requestAnimationFrame(step);
}
function draw() {
  if (!X || !X.live || !X.pose) return; const p = X.pose, H = X.b.p.H, r = p.rise;
  for (const m of X.items) { const u = m.userData, c = u.c, mv = u.q.move, k = mv ? X.cur[mv.id] || 0 : 0, e = r >= 1 ? 1 : ez(r * 1.7 - c[1] / H * .7); let x = c[0], z = c[2], a = 0;
    if (mv && mv.t === 'door') { a = -mv.dir * k * 1.6; const dx = x - mv.px, z0 = z; x = mv.px + dx * Math.cos(a) + z0 * Math.sin(a); z = -dx * Math.sin(a) + z0 * Math.cos(a); } if (mv && mv.t === 'drawer') x += mv.dir * mv.dist * k;
    m.visible = u.on > .03 && e > .002; m.position.set(x, c[1] * e + (1 - u.on) * 1100, z); m.rotation.y = a; m.scale.set(1, Math.max(e, .002), 1); }
  X.hub.rotation.y = X.rot; X.cut.constant = X.clip > 3100 ? 1e5 : X.clip;
  const { C } = X, d = PER / p.s, th = p.th; C.position.set(0, d * Math.cos(th), d * Math.sin(th)); C.up.set(0, Math.sin(th), -Math.cos(th)); C.lookAt(0, 0, 0); C.fov = 2 * Math.atan(p.h / 2 / PER) * 180 / Math.PI; C.aspect = p.w / p.h; C.setViewOffset(p.w, p.h, p.w / 2 - p.cx, p.h / 2 - p.cy, p.w, p.h);
  X.floor.scale.set(p.fw / p.s, p.fh / p.s, 1); X.floor.position.x = p.fx / p.s; X.R.domElement.style.opacity = p.fade; X.R.render(X.S, C);
}
const V = T && new T.Vector2(), Q = T && new T.Raycaster();
return {
  PER, get live() { return !!(X && X.live); }, get rot() { return X ? X.rot : 0; },
  open(host, b) { if (dead) return false; try { X = X || build(); } catch (e) { dead = true; return false; } if (X.b !== b) set(b); X.live = true; X.mark = 0; X.rot = -1.5; X.rotTo = -.42; if (calm.matches) X.rot = -.42; host.append(X.R.domElement); return true; },
  close() { if (!X) return; X.live = false; cancelAnimationFrame(X.raf); X.raf = 0; X.R.domElement.remove(); X.w = 0; },
  /* p: w, h размер полотна; cx, cy середина книги на нем; s пикселей в мм; th наклон, рад; rise 0..1; fw, fh, fx тень на странице */
  pose(p) { if (!X || !X.live) return; if (X.w !== p.w || X.h !== p.h) { X.w = p.w; X.h = p.h; X.R.setSize(p.w, p.h, false); } X.pose = p; if (!X.raf) draw(); },
  attach(host) { if (X && X.live) host.append(X.R.domElement); }, ctx, tick,
  mark(n) { if (!X || X.mark === n) return; X.mark = n; dress(); tick(); },
  turn(dx) { X.rotTo = null; X.rot += dx; tick(); },
  hit(x, y) { if (!X || !X.live || !X.pose) return null; const p = X.pose; V.set(x / p.w * 2 - 1, 1 - y / p.h * 2); X.C.updateMatrixWorld(); Q.setFromCamera(V, X.C); const l = Q.intersectObjects(X.items.filter(m => m.visible)).filter(h => h.object.material !== X.ghost && h.point.y <= X.clip); return l.length ? l[0].object.userData.q : null; },
  over(x, y) { if (!X || !X.live || !X.pose) return false; const p = X.pose; V.set(x / p.w * 2 - 1, 1 - y / p.h * 2); X.C.updateMatrixWorld(); Q.setFromCamera(V, X.C); return Q.intersectObjects(X.items.filter(m => m.visible)).length > 0; }
};
})();
