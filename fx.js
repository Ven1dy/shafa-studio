/* Общие эффекты для 3D-модели и фильма: растворение комнаты, темная студия с отражением, частицы, схема разборки */
window.FX = (() => {
const cl = (x, a, z) => Math.max(a === undefined ? 0 : a, Math.min(z === undefined ? 1 : z, x)), ez = x => { x = cl(x); return x * x * (3 - 2 * x); };
const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }, BG = 0x151617;

/* Куда уезжает деталь при разборке */
const PULL = { doors: [0, 0, 900], glux: [0, 0, 700], falsh: [0, 350, 500], panel: [-500, 0, 0], tumba: [250, 0, 300] };
function pull(b, q) {
  const c = [q.box[0] + q.box[3] / 2, q.box[1] + q.box[4] / 2, -(q.box[2] + q.box[5] / 2)], p = (PULL[q.layer] || [0, 0, 0]).slice(), mid = b.W / 2, s = Math.sign(c[0] - mid);
  if (q.layer === 'falsh') { p[2] += q.mat === 'F' ? 450 : 0; p[0] = (c[0] - mid) * .3; p[1] += (c[1] - 2400) * .6; }
  else if (q.layer === 'tumba') { p[0] += (c[0] - 170) * 1.6; p[1] += (c[1] - 430) * 2.4; p[2] += (c[2] - 364) * .5; }
  else if (q.layer === 'panel') p[2] += (c[2] - 1500) * .15;
  else if (q.layer === 'back') { if (q.code === 'h2') p[2] = -1500; else p[0] = s * 1250; }
  else if (['drawers', 'korpus', 'shelf'].includes(q.layer)) {
    if (q.box[2] >= 590) { p[2] = -700 + (c[2] + 855) * .6; p[1] = (c[1] - 1850) * 1.4; p[0] = (c[0] - mid) * .25; }
    else { p[0] = s * (q.layer === 'drawers' ? 0 : ['shelf'].includes(q.layer) || ['mt', 'cz'].includes(q.code) ? 750 : 100); if (q.code === 'st') p[2] = -350; if (q.code === 'nak') p[2] = 350; if (q.layer !== 'drawers') p[1] = (c[1] - 1000) * .12; else { p[0] = q.code === 'df' ? -s * 160 : 0; if (q.code === 'ds') p[2] = (c[2] + 305) * .5; } }
  }
  return p;
}
/* Очередь детали при разборке: 0 уходит первой */
const LAG = { doors: 0, falsh: .12, glux: .3, tumba: .2, panel: .34, drawers: .5, shelf: .66, korpus: .78, back: .9 };
const lag = q => cl((LAG[q.layer] || 0) + (q.box[1] / 2700) * .08 + hash((q.id || 0) + 3) * .05), STG = 1.1;
const part = (k, l) => ez(k * (1 + STG) - STG * l); // доля k разборки для детали с очередью l

/* Комната растворяется волной от шкафа: копии материалов с отсечением по шуму */
function dissolve(M) {
  const U = { uD: { value: 0 } }, out = Object.assign({}, M), mats = [];
  const f = s => { s.uniforms.uD = U.uD; s.vertexShader = s.vertexShader.replace('void main() {', 'varying vec3 vWp;\nvoid main() {').replace('#include <project_vertex>', '#include <project_vertex>\nvWp = (modelMatrix * vec4(transformed, 1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('void main() {', `varying vec3 vWp; uniform float uD;
float hh(vec3 p) { p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float nn(vec3 x) { vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f); return mix(mix(mix(hh(i), hh(i + vec3(1, 0, 0)), f.x), mix(hh(i + vec3(0, 1, 0)), hh(i + vec3(1, 1, 0)), f.x), f.y), mix(mix(hh(i + vec3(0, 0, 1)), hh(i + vec3(1, 0, 1)), f.x), mix(hh(i + vec3(0, 1, 1)), hh(i + vec3(1, 1, 1)), f.x), f.y), f.z); }
void main() { float dE = 1.;
if (uD > .001) { float w = length(vWp - vec3(825., 1200., -200.)) / 4600. * .62 + (nn(vWp * .0042) * .6 + nn(vWp * .021) * .4) * .38; dE = w - uD * 1.12; if (dE < 0.) discard; }`)
      .replace('#include <dithering_fragment>', '#include <dithering_fragment>\nif (dE < .05) { float g = 1. - dE / .05; gl_FragColor.rgb += vec3(1., .52, .16) * g * g * 1.5; }'); };
  for (const k of ['wall', 'door', 'cloth', 'floor', 'ceil', 'white', 'black']) { out[k] = M[k].clone(); out[k].onBeforeCompile = f; mats.push(k); }
  return { M: out, mats, set(rm, d) { U.uD.value = d; rm.all.visible = d < .999; rm.all.traverse(o => { const m = o.material; if (m && m.isMeshBasicMaterial && m.transparent) { if (m.userData.o === undefined) m.userData.o = m.opacity; m.opacity = m.userData.o * (1 - cl(d * 2.2)); } }); } };
}

/* Темная студия: круглый пол с подсветкой, тень и кольцо */
function studio(S, r) {
  const T = THREE, g = new T.Group(), c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d'), l = x.createRadialGradient(256, 256, 0, 256, 256, 256); l.addColorStop(0, '#55585d'); l.addColorStop(.3, '#393b3f'); l.addColorStop(.68, '#1f2022'); l.addColorStop(1, '#151617'); x.fillStyle = l; x.fillRect(0, 0, 512, 512);
  const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; const R0 = r || 9500, fl = new T.Mesh(new T.CircleGeometry(R0, 72), new T.MeshBasicMaterial({ map: t, transparent: true, opacity: .8 })), sh = new T.Mesh(new T.CircleGeometry(R0, 48), new T.ShadowMaterial({ opacity: .38 }));
  fl.rotation.x = sh.rotation.x = -Math.PI / 2; fl.position.set(825, -4, 100); sh.position.set(825, -3, 100); sh.receiveShadow = true; fl.renderOrder = -3; sh.renderOrder = -2; g.add(fl, sh);
  const ring = new T.Mesh(new T.RingGeometry(.86, 1, 96), new T.MeshBasicMaterial({ color: 0xffb765, transparent: true, blending: T.AdditiveBlending, depthWrite: false, opacity: 0 })); ring.rotation.x = -Math.PI / 2; ring.position.set(825, 4, -200); ring.visible = false; g.add(ring); g.visible = false; S.add(g);
  // контровой свет: холодный сзади слева, теплый сзади справа; источники есть всегда, меняется только сила
  const rl = [[0x9cc4ff, -4200, 3600, -5200], [0xffb067, 6500, 2600, -3800]].map(q => { const d = new T.DirectionalLight(q[0], 0); d.position.set(q[1], q[2], q[3]); d.target.position.set(825, 1000, 0); S.add(d, d.target); return d; });
  return { g, glass(k) { fl.material.opacity = 1 - .2 * k; }, light(k) { rl[0].intensity = .9 * k; rl[1].intensity = .75 * k; }, ring(k) { ring.visible = k > 0 && k < 1; if (ring.visible) { ring.scale.setScalar(300 + 6200 * (1 - (1 - k) ** 2)); ring.material.opacity = .5 * (1 - k) ** 1.6; } } };
}
/* Кадр с отражением в полу: сначала зеркальная копия, поверх полупрозрачный пол и сама сцена */
function render(R, S, C, o) {
  o.st.g.visible = o.k > .001; if (!(o.k > .001) || !o.mirror) { R.render(S, C); return; }
  const bg = S.background, hid = (o.hide || []).concat(o.st.g).map(x => [x, x.visible]); hid.forEach(h => h[0].visible = false); o.g.forEach(g => g.scale.y = -1); R.shadowMap.autoUpdate = false; R.render(S, C);
  o.g.forEach(g => g.scale.y = 1); hid.forEach(h => h[0].visible = h[1]); R.shadowMap.autoUpdate = true; R.autoClear = false; R.clearDepth(); S.background = null; R.render(S, C); R.autoClear = true; S.background = bg;
}

/* Светящиеся частицы: список собирается заново в каждом кадре, поэтому перемотка точная */
function points(n) {
  const T = THREE, g = new T.BufferGeometry(), P = new Float32Array(n * 3), K = new Float32Array(n * 3), Z = new Float32Array(n), U = { uS: { value: 1 } };
  g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('aC', new T.BufferAttribute(K, 3)); g.setAttribute('aS', new T.BufferAttribute(Z, 1));
  const m = new T.Points(g, new T.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, blending: T.AdditiveBlending, vertexShader: 'attribute vec3 aC; attribute float aS; uniform float uS; varying vec3 vC; void main() { vC = aC; vec4 p = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * p; gl_PointSize = min(aS * uS / -p.z, 420.); }', fragmentShader: 'varying vec3 vC; void main() { float d = length(gl_PointCoord - .5) * 2.; float a = max(0., 1. - d); gl_FragColor = vec4(vC * (a * a * .55 + pow(a, 8.) * 1.4), 1.); }' })); m.frustumCulled = false; m.renderOrder = 5; let i = 0;
  return { m, begin() { i = 0; }, add(x, y, z, s, r, gg, b) { if (i >= n) return; P[i * 3] = x; P[i * 3 + 1] = y; P[i * 3 + 2] = z; K[i * 3] = r; K[i * 3 + 1] = gg; K[i * 3 + 2] = b; Z[i++] = s; }, end(R, C) { g.setDrawRange(0, i); for (const k in g.attributes) g.attributes[k].needsUpdate = true; U.uS.value = R.domElement.height / (2 * Math.tan(C.fov * Math.PI / 360)); m.visible = i > 0; } };
}
return { cl, ez, hash, BG, pull, lag, part, dissolve, studio, render, points };
})();
