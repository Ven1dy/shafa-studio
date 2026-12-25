/* Общие материалы, свет и комната для 3D-модели и анимации сборки */
window.Mats = (() => {
const imgs = {}, got = {}, TILE = 1300; // размер рисунка на плите, мм
const img = k => imgs[k] || (imgs[k] = new Promise(y => { const i = new Image(); i.onload = () => { got[k] = i; y(i); }; i.src = TEX[k]; }));
const canvas = (n, f) => { const c = document.createElement('canvas'); c.width = c.height = n; f(c.getContext('2d'), n); return c; };

const cap = s => { s.fragmentShader = s.fragmentShader.replace('#include <dithering_fragment>', '#include <dithering_fragment>\nif (!gl_FrontFacing) gl_FragColor = vec4(.80, .67, .50, 1.);'); };
function make(R, redraw) {
  const T = THREE, aniso = Math.min(8, R.capabilities.getMaxAnisotropy()), col = h => new T.Color(h).convertSRGBToLinear();
  const photo = (k, wrap, sx, sy) => { const t = new T.Texture(); t.wrapS = t.wrapT = wrap; t.anisotropy = aniso; t.encoding = T.sRGBEncoding; t.repeat.set(sx || 1, sy || 1); const set = i => { t.image = i; t.needsUpdate = true; }; if (got[k]) set(got[k]); else img(k).then(i => { set(i); redraw(); }); return t; };
  // мелкая шагрень поверхности PE
  const pe = new T.CanvasTexture(canvas(256, (g, n) => { const d = g.createImageData(n, n); let s = 9; for (let i = 0; i < n * n; i++) { s = s * 16807 % 2147483647; const v = 110 + s % 60; d.data.set([v, v, v, 255], i * 4); } g.putImageData(d, 0, 0); g.globalAlpha = .5; for (let k = 0; k < 3; k++) g.drawImage(g.canvas, 1, 1); }));
  pe.wrapS = pe.wrapT = T.RepeatWrapping; pe.repeat.set(TILE / 90, TILE / 90); pe.anisotropy = aniso;
  const std = o => new T.MeshStandardMaterial(Object.assign({ metalness: 0, roughness: .6 }, o));
  const oak = photo('D', T.MirroredRepeatWrapping);
  const M = {
    F: std({ color: col(0xecddc8), roughness: .5, bumpMap: pe, bumpScale: .25 }),
    B: std({ color: col(0x707070), roughness: .55, bumpMap: pe, bumpScale: .25 }),
    D: std({ map: oak, bumpMap: oak, bumpScale: 1.2, roughness: .62 }),
    H: std({ color: col(0x7a7a7a), roughness: .85 }),
    black: std({ color: col(0x1b1a19), roughness: .45 }), steel: std({ color: col(0xc4c6c8), roughness: .25, metalness: .9 }), white: std({ color: col(0xf4f3f0), roughness: .4 }),
    wall: std({ color: col(0xd9d5cc), roughness: .95 }), door: std({ color: col(0xdedbd0), roughness: .6 }), cloth: std({ color: col(0xe9e6e0), roughness: 1 }),
    floor: std({ map: photo('floor', T.RepeatWrapping), roughness: .5 }), ceil: std({ map: photo('concrete', T.RepeatWrapping), roughness: .95 })
  };
  // на разрезе внутренняя сторона коробки закрашивается цветом стружки, срез выглядит сплошным
  for (const k of ['F', 'B', 'D', 'H']) M[k].onBeforeCompile = cap;
  ['8f9d8c', 'cdbda6', '66727f', 'a8644f', 'e8e2d6', '454d58', 'b7a4ab', '7f6d5c'].forEach((h, i) => M['t' + i] = std({ color: col('#' + h), roughness: .97 }));
  for (const k in M) M[k].envMapIntensity = .46; M.steel.envMapIntensity = .9; M.ceil.envMapIntensity = .8;
  // отражения: светлая комната с окном и лампой
  const env = new T.Scene(), box = (c, k, s, p) => { const m = new T.Mesh(new T.BoxGeometry(...s), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), side: T.BackSide })); m.position.set(...p); env.add(m); };
  box(0xffffff, .62, [10, 6, 10], [0, 0, 0]);
  const lampP = (k, w, h, p, r) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(1, .98, .95).multiplyScalar(k), side: T.DoubleSide })); m.position.set(...p); m.rotation.set(...r); env.add(m); };
  lampP(5, 4, 2, [1, 0.6, 4.8], [0, 0, 0]); lampP(3, 3, 3, [0, 2.9, 0], [Math.PI / 2, 0, 0]);
  const fl = new T.Mesh(new T.PlaneGeometry(10, 10), new T.MeshBasicMaterial({ color: new T.Color(.3, .26, .22), side: T.DoubleSide })); fl.position.y = -2.9; fl.rotation.x = Math.PI / 2; env.add(fl);
  const pm = new T.PMREMGenerator(R); M.env = pm.fromScene(env, .03).texture; pm.dispose();
  return M;
}

function setup(R, S, M, w) {
  const T = THREE, hemi = new T.HemisphereLight(0xffffff, 0xd0c8c0, .2); R.outputEncoding = T.sRGBEncoding; R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap;
  S.environment = M.env; S.add(hemi);
  const sun = new T.DirectionalLight(0xfffaf4, .3); sun.position.set(3900, 3800, 4600); sun.target.position.set(700, 900, 300); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 5;
  Object.assign(sun.shadow.camera, { left: -w, right: w, top: w, bottom: -w, near: 500, far: 15000 }); sun.shadow.bias = -.0004; sun.shadow.normalBias = 5; S.add(sun, sun.target); return { sun, hemi };
}

/* Координаты текстуры в мм: волокно всегда вдоль длины детали, стеновые щиты идут одним рисунком */
function uv(g, q, c) {
  const p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv, oak = q.mat === 'D', ax = q.ax ? q.ax[0] : 'y', wall = q.layer === 'panel', off = wall ? 0 : q.n * 211 % 900, S = TILE;
  for (let i = 0; i < u.count; i++) {
    const P = { x: p.getX(i) + c[0], y: p.getY(i) + c[1], d: p.getZ(i) + c[2] }, N = { x: n.getX(i), y: n.getY(i), d: n.getZ(i) }, face = Object.keys(N).find(k => Math.abs(N[k]) > .5) || 'x', o = ['x', 'y', 'd'].filter(k => k !== face), l = o.includes(ax) ? ax : o[0], w = o.find(k => k !== l);
    u.setXY(i, (P[w] + off) / S, (P[l] + (wall ? 40 : off)) / S);
  }
}

/* Геометрия детали: коробка или щит с вырезами */
function geo(q) {
  const T = THREE, b = q.box, c = [b[0] + b[3] / 2, b[1] + b[4] / 2, -(b[2] + b[5] / 2)]; let g;
  if (q.cutouts && q.cutouts.length) { // щит в плоскости фасада, длина по y
    const w = b[3], h = b[4], low = q.cutouts[0].v < 1, X = low ? -w / 2 : w / 2, k = low ? 1 : -1, s = new T.Shape(), cs = q.cutouts.slice().sort((a, d) => a.u - d.u);
    s.moveTo(-X, -h / 2); s.lineTo(X, -h / 2); for (const t of cs) { const y = t.u - h / 2; s.lineTo(X, y); s.lineTo(X + k * t.h, y); s.lineTo(X + k * t.h, y + t.w); s.lineTo(X, y + t.w); } s.lineTo(X, h / 2); s.lineTo(-X, h / 2); s.closePath();
    g = new T.ExtrudeGeometry(s, { depth: b[5], bevelEnabled: false }); g.translate(0, 0, -b[5] / 2);
  } else g = new T.BoxGeometry(b[3], b[4], b[5]);
  uv(g, q, c); return { g, c };
}
const round = (w, h, d, r) => { const T = THREE, s = new T.Shape(), x = w / 2 - r, y = h / 2 - r; s.absarc(x, y, r * .999, 0, Math.PI / 2); s.absarc(-x, y, r * .999, Math.PI / 2, Math.PI); s.absarc(-x, -y, r * .999, Math.PI, Math.PI * 1.5); s.absarc(x, -y, r * .999, Math.PI * 1.5, Math.PI * 2); const e = Math.min(r, d / 2 - 1) * .8, g = new T.ExtrudeGeometry(s, { depth: d - 2 * e, bevelEnabled: true, bevelSize: 0, bevelThickness: e, bevelSegments: 4, curveSegments: 8, bevelOffset: 0 }); g.translate(0, 0, -(d - 2 * e) / 2); return g; };

let stripT = null, blobT = null;
const strip = () => stripT || (stripT = new THREE.CanvasTexture(canvas(128, (g, n) => { const l = g.createLinearGradient(0, 0, 0, n); l.addColorStop(0, 'rgba(20,14,10,.75)'); l.addColorStop(.3, 'rgba(20,14,10,.28)'); l.addColorStop(1, 'rgba(20,14,10,0)'); g.fillStyle = l; g.fillRect(0, 0, n, n); })));
const blob = () => blobT || (blobT = new THREE.CanvasTexture(canvas(256, (g, n) => { g.shadowColor = 'rgba(20,14,10,.95)'; g.shadowBlur = 26; g.shadowOffsetX = n; g.fillStyle = '#000'; g.fillRect(28 - n, 34, n - 56, n - 68); })));

/* Вещи для оценки вместимости: одежда на штанге, стопки, короба. Размеры примерные. */
function things(b, M) {
  const T = THREE, out = [], W = b.W; let s = 11; const rnd = (a, z) => a + (s = s * 16807 % 2147483647) / 2147483647 * (z - a), mat = () => M['t' + Math.floor(rnd(0, 7.99))];
  const put = (g, m, x, y, d, move) => { const q = new T.Mesh(g, m); q.castShadow = q.receiveShadow = true; q.userData = { q: { move }, c: [x, y, -d], pull: [0, 0, 0] }; out.push(q); };
  const wear = (th, h, w) => { const p = new T.Shape(); p.moveTo(-55, 0); p.quadraticCurveTo(0, -26, 55, 0); p.lineTo(w - 25, -52); p.quadraticCurveTo(w, -66, w, -110); p.lineTo(w - 18, -h); p.lineTo(18 - w, -h); p.lineTo(-w, -110); p.quadraticCurveTo(-w, -66, 25 - w, -52); p.closePath(); const g = new T.ExtrudeGeometry(p, { depth: th - 12, bevelEnabled: true, bevelThickness: 6, bevelSize: 7, bevelSegments: 2, curveSegments: 5 }); g.translate(0, 0, -(th - 12) / 2); g.rotateY(Math.PI / 2); return g; };
  for (let x = 70, i = 0; x < W - 60; i++) { const th = rnd(24, 40), z = i % 26, h = z < 11 ? rnd(690, 780) : z < 18 ? rnd(980, 1120) : rnd(620, 700); put(wear(th, h, rnd(205, 238)), mat(), x + th / 2, 1682, 857); x += th + rnd(8, 20); }
  const pile = (x, y, d, w, l, n, max, move) => { let t = y; for (let i = 0; i < n; i++) { const h = rnd(26, 40); if (t + h > y + max) break; const g = round(w - rnd(0, 18), h, l - rnd(0, 16), 12); put(g, mat(), x + rnd(-6, 6), t + h / 2, d + rnd(-5, 5), move); t += h + 1; } };
  for (const q of b.parts) { const [x, y, d, w, h, t] = q.box;
    if (q.code === 'sh') for (const k of [.27, .75]) pile(x + w / 2 + (x < W / 2 ? 12 : -12), y + h, d + t * k, 300, 236, 3 + Math.floor(rnd(0, 2.5)), 150);
    if (q.code === 'db') for (const k of [.18, .5, .82]) pile(x + w / 2, y + h, d + t * k, 270, 140, 3, 100, q.move);
    if (q.code === 'p2') for (const k of [.13, .36, .64, .87]) { put(round(330, 190, 420, 14), M['t' + (k < .5 ? 1 : 4)], x + w * k, y + h + 96, d + 240); put(new T.BoxGeometry(90, 34, 3), M.t7, x + w * k, y + h + 100, d + 28); } }
  for (const [x, y, k] of [[520, 0, 4], [520, 121, 6], [870, 0, 1], [1150, 0, 5], [1150, 121, 3]]) put(round(320, 120, 210, 6), M['t' + k], x, y + 60, 900);
  return out;
}

/* Комната по фото: стены, ламинат, бетонный потолок; furn - кровать, дверь, кондиционер (размеры на глаз) */
function room(b, M) {
  const T = THREE, W = b.W, LP = b.LP, H = b.p.H + 5, D = WC.DEEP, XR = W + 1250, all = new T.Group(), furn = new T.Group();
  const pl = (w, h, x, y, z, rx, ry, m, s) => { const g = new T.PlaneGeometry(w, h); if (s) { const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * w / s, u.getY(i) * h / s); } const q = new T.Mesh(g, m); q.position.set(x, y, z); q.rotation.set(rx, ry, 0); q.receiveShadow = true; all.add(q); return q; }, P = Math.PI / 2;
  pl(LP + D, H, -1, H / 2, (LP - D) / 2, 0, P, M.wall); pl(W + 2, H, W / 2, H / 2, -D, 0, 0, M.wall); pl(D, H, W + 1, H / 2, -D / 2, 0, -P, M.wall); pl(XR - W, H, (XR + W) / 2 + 1, H / 2, 0, 0, 0, M.wall); pl(LP, H, XR, H / 2, LP / 2, 0, -P, M.wall); pl(XR, H, XR / 2, H / 2, LP, 0, Math.PI, M.wall);
  pl(XR, LP + D, XR / 2, -1, (LP - D) / 2, -P, 0, M.floor, 1200); pl(XR, LP + D, XR / 2, H, (LP - D) / 2, P, 0, M.ceil, 2400);
  const add = (g, m, x, y, z, ry) => { const q = new T.Mesh(g, m); q.position.set(x, y, z); if (ry) q.rotation.y = ry; q.castShadow = q.receiveShadow = true; furn.add(q); }, bx = (w, h, d, m, x, y, z) => add(new T.BoxGeometry(w, h, d), m, x + w / 2, y + h / 2, z + d / 2);
  const z0 = 727 + 60, bw = 1600; // кровать изголовьем к средней панели
  add(round(2030, 270, bw, 50), M.cloth, 130 + 1015, 195, z0 + bw / 2); add(round(2010, 190, bw - 10, 80), M.cloth, 130 + 1005, 415, z0 + bw / 2); add(round(110, 1010, bw + 20, 50), M.cloth, 78, 525, z0 + bw / 2);
  for (const k of [.27, .73]) { const q = new T.Mesh(round(170, 460, 680, 80), M.white); q.position.set(270, 660, z0 + bw * k); q.rotation.z = .42; q.castShadow = q.receiveShadow = true; furn.add(q); }
  const dx = W + 290; bx(80, 2130, 24, M.door, dx, 0, 0); bx(80, 2130, 24, M.door, dx + 800, 0, 0); bx(720, 80, 24, M.door, dx + 80, 2050, 0); bx(712, 2042, 10, M.door, dx + 84, 4, 0); bx(712, 5, 3, M.black, dx + 84, 1010, 10); bx(120, 12, 40, M.black, dx + 100, 1030, 10); bx(82, 150, 9, M.white, W + 110, 1000, 0); bx(82, 82, 9, M.white, W + 110, 300, 0);
  add(round(840, 290, 200, 40), M.white, W + 760, 2400, 100); bx(700, 18, 6, M.black, W + 410, 2290, 196);
  // мягкое затемнение в углах комнаты и под кроватью
  const sh = strip(), W2 = 420, low = (w, x, z, ry, y, a) => { const m = new T.MeshBasicMaterial({ map: sh, transparent: true, depthWrite: false, opacity: a }), q = new T.Mesh(new T.PlaneGeometry(w, W2), m); q.rotation.order = 'YXZ'; q.rotation.set(-P, ry, 0); q.position.set(x, y, z); q.renderOrder = 1; return q; };
  const ring = (y, a, up) => { const t = [[XR - W, (XR + W) / 2, W2 / 2, 0], [W, W / 2, W2 / 2, 0], [LP, W2 / 2, LP / 2, P], [LP, XR - W2 / 2, LP / 2, -P], [XR, XR / 2, LP - W2 / 2, Math.PI]]; for (const [w, x, z, r] of t) { const q = low(w, x, z, r, y, a); if (up) { q.rotation.x = P; q.rotation.y += Math.PI; } all.add(q); } };
  ring(.5, .5); ring(H - 1.5, .55, true);
  const bed = new T.Mesh(new T.PlaneGeometry(2500, bw + 460), new T.MeshBasicMaterial({ map: blob(), transparent: true, depthWrite: false, opacity: .62 })); bed.rotation.x = -P; bed.position.set(1150, 1, z0 + bw / 2); bed.renderOrder = 1; furn.add(bed);
  all.add(furn); return { all, furn };
}
return { ready: () => Promise.all(['D', 'floor', 'concrete'].map(img)), make, setup, geo, uv, room, things, TILE };
})();
