/* Выгрузка файлов: DXF деталей и листов для станка, 3D-модель GLB и USDZ с движением дверей и ящиков, ZIP без сжатия */
(function (root) {
const C = typeof module !== 'undefined' ? require('./calc.js') : root.WC, utf = s => new TextEncoder().encode(s), r2 = v => Math.round(v * 100) / 100, r5 = v => Math.round(v * 1e5) / 1e5;

/* ---------- ZIP: файлы лежат как есть. align - выравнивание данных, для USDZ нужно 64 ---------- */
const CRC = (() => { const t = new Uint32Array(256); for (let i = 0; i < 256; i++) { let c = i; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[i] = c >>> 0; } return t; })();
const crc = d => { let c = 0xFFFFFFFF; for (let i = 0; i < d.length; i++) c = CRC[(c ^ d[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
function zip(files, align) {
  const out = [], dir = [], now = new Date(), dt = [now.getHours() << 11 | now.getMinutes() << 5 | now.getSeconds() >> 1, now.getFullYear() - 1980 << 9 | now.getMonth() + 1 << 5 | now.getDate()]; let at = 0; const put = a => { out.push(a); at += a.length; };
  for (const [name, body] of files) {
    const n = utf(name), d = typeof body === 'string' ? utf(body) : body, sum = crc(d); let ex = 0; if (align) { ex = (align - (at + 30 + n.length) % align) % align; if (ex && ex < 4) ex += align; }
    const h = (sig, len, tail) => { const v = new DataView(new ArrayBuffer(len)); let p = 0; const w = (x, s) => { s === 4 ? v.setUint32(p, x, true) : v.setUint16(p, x, true); p += s; }; w(sig, 4); if (len === 46) w(20, 2); w(20, 2); w(0x800, 2); w(0, 2); w(dt[0], 2); w(dt[1], 2); w(sum, 4); w(d.length, 4); w(d.length, 4); w(n.length, 2); w(len === 46 ? 0 : ex, 2); tail && tail(w); return new Uint8Array(v.buffer); }, start = at;
    put(h(0x04034b50, 30)); put(n); if (ex) { const e = new Uint8Array(ex); new DataView(e.buffer).setUint16(0, 0x1986, true); new DataView(e.buffer).setUint16(2, ex - 4, true); put(e); } put(d);
    dir.push(h(0x02014b50, 46, w => { w(0, 2); w(0, 2); w(0, 2); w(0, 4); w(start, 4); }), n);
  }
  const at0 = at; dir.forEach(put); const e = new DataView(new ArrayBuffer(22)); e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, at - at0, true); e.setUint32(16, at0, true); put(new Uint8Array(e.buffer));
  const all = new Uint8Array(at); let p = 0; for (const a of out) { all.set(a, p); p += a.length; } return all;
}

/* ---------- DXF R12: только LINE, CIRCLE, POLYLINE, TEXT, читают станки и любые CAD ---------- */
function dxf(w, h, draw) {
  const L = {}, E = [], lay = (n, c) => { L[n] = c; return n; }, g = (...a) => E.push(...a);
  draw({ line(n, c, x1, y1, x2, y2) { g(0, 'LINE', 8, lay(n, c), 10, r2(x1), 20, r2(y1), 30, 0, 11, r2(x2), 21, r2(y2), 31, 0); }, circle(n, c, x, y, d) { g(0, 'CIRCLE', 8, lay(n, c), 10, r2(x), 20, r2(y), 30, 0, 40, r2(d / 2)); },
    poly(n, c, pts) { g(0, 'POLYLINE', 8, lay(n, c), 66, 1, 10, 0, 20, 0, 30, 0, 70, 1); for (const p of pts) g(0, 'VERTEX', 8, n, 10, r2(p[0]), 20, r2(p[1]), 30, 0); g(0, 'SEQEND', 8, n); }, text(n, c, x, y, s, t) { g(0, 'TEXT', 8, lay(n, c), 10, r2(x), 20, r2(y), 30, 0, 40, s, 1, t); } });
  const N = Object.keys(L), a = [0, 'SECTION', 2, 'HEADER', 9, '$ACADVER', 1, 'AC1009', 9, '$EXTMIN', 10, 0, 20, 0, 30, 0, 9, '$EXTMAX', 10, r2(w), 20, r2(h), 30, 0, 0, 'ENDSEC', 0, 'SECTION', 2, 'TABLES', 0, 'TABLE', 2, 'LTYPE', 70, 1, 0, 'LTYPE', 2, 'CONTINUOUS', 70, 0, 3, 'Solid line', 72, 65, 73, 0, 40, 0, 0, 'ENDTAB', 0, 'TABLE', 2, 'LAYER', 70, N.length, ...N.flatMap(n => [0, 'LAYER', 2, n, 70, 0, 62, L[n], 6, 'CONTINUOUS']), 0, 'ENDTAB', 0, 'ENDSEC', 0, 'SECTION', 2, 'ENTITIES', ...E, 0, 'ENDSEC', 0, 'EOF'];
  let s = ''; for (let i = 0; i < a.length; i += 2) s += a[i] + '\r\n' + a[i + 1] + '\r\n'; return s;
}
const num = v => String(C.r1(v)).replace('.', '_'), LAT = { а: 'a', б: 'b', в: 'v', г: 'g', д: 'd' }, key = v => v.key.replace(/[а-д]/, c => LAT[c]).replace(/^(\d)(?!\d)/, '0$1');
const thick = m => m === 'H' ? 3 : 18, layer = h => h.f ? `DRILL_D${num(h.d)}_${h.thru ? 'THRU' : 'T' + num(h.t)}` : `EDGE_D${num(h.d)}_T${num(h.t)}_Z9`;
// контур готовой детали, вырезы стоят у нижнего или верхнего края
function outline(v) { const L = v.L, W = v.W, low = v.cut.filter(c => c.v < 1).sort((a, b) => a.u - b.u), top = v.cut.filter(c => c.v >= 1).sort((a, b) => b.u - a.u), p = [[0, 0]]; for (const c of low) p.push([c.u, 0], [c.u, c.h], [c.u + c.w, c.h], [c.u + c.w, 0]); p.push([L, 0], [L, W]); for (const c of top) p.push([c.u + c.w, W], [c.u + c.w, W - c.h], [c.u, W - c.h], [c.u, W]); p.push([0, W]); return p; }
function part(v, face) { const X = u => face === 2 ? v.L - u : u; return dxf(v.L, v.W, d => { const p = outline(v).map(q => [X(q[0]), q[1]]); d.poly('CONTOUR', 7, face === 2 ? p.reverse() : p);
  for (const h of v.holes) { if (h.f) { if (h.thru || h.f === face) d.circle(layer(h), h.thru ? 1 : 5, X(h.u), h.v, h.d); } else if (face === 1) { const s = { u0: [1, 0], u1: [-1, 0], v0: [0, 1], v1: [0, -1] }[h.side], n = [s[1], s[0]], r = h.d / 2, a = [h.u, h.v], z = [h.u + s[0] * h.t, h.v + s[1] * h.t]; for (const k of [-1, 1]) d.line(layer(h), 3, a[0] + n[0] * r * k, a[1] + n[1] * r * k, z[0] + n[0] * r * k, z[1] + n[1] * r * k); d.line(layer(h), 3, z[0] - n[0] * r, z[1] - n[1] * r, z[0] + n[0] * r, z[1] + n[1] * r); } }
  d.text('INFO', 8, 0, -40, 20, `No ${key(v)}  ${C.r1(v.L)} x ${C.r1(v.W)} x ${thick(v.mat)}  qty ${v.qty}  side ${face === 1 ? 'A' : 'B'}`); }); }
function sheet(s, k) { const m = C.MAT[k]; return dxf(m.L, m.W, d => { d.poly('SHEET', 8, [[0, 0], [m.L, 0], [m.L, m.W], [0, m.W]]); const Y = y => m.W - y;
  for (const q of s.put) { d.poly('PARTS', 7, [[q.x, Y(q.y + q.h)], [q.x + q.w, Y(q.y + q.h)], [q.x + q.w, Y(q.y)], [q.x, Y(q.y)]]); d.text('INFO', 8, q.x + 10, Y(q.y + q.h) + 10, Math.min(40, q.h * .5, q.w * .2), 'No ' + q.n); } s.cuts.forEach(c => d.line(c.trim ? 'TRIM' : 'CUTS', c.trim ? 4 : 1, c.x, Y(c.y), c.x + (c.v ? 0 : c.len), Y(c.y + (c.v ? c.len : 0)))); }); }
function cnc(b, sheets) {
  const F = [], T = []; for (const v of b.variants) { const two = v.holes.some(h => h.f === 2); for (const f of two ? [1, 2] : [1]) { const n = `detali/N${key(v)}_${num(v.L)}x${num(v.W)}_${v.qty}sht${two ? (f === 1 ? '_A' : '_B') : ''}.dxf`; F.push([n, part(v, f)]); T.push([n.slice(7), v.key, v.name + (v.tag ? ', ' + v.tag : ''), C.MAT[v.mat].short, v.qty, v.holes.filter(h => f === 1 ? h.f !== 2 : h.f === 2 || h.thru).length]); } }
  for (const k of C.MK) sheets[k].forEach((s, i) => { const n = `raskroy/${{ F: 'vanil', B: 'antracit', D: 'dub', H: 'hdf' }[k]}_${i + 1}.dxf`; F.push([n, sheet(s, k)]); });
  F.push(['prochti.txt', '\ufeff' + [`Гардероб, ниша ${b.p.niche} мм. DXF R12, все размеры в миллиметрах, масштаб 1:1.`, '', 'ДЕТАЛИ, папка detali', 'Размер готовый, с кромкой: сверлить после кромления. Ноль в левом нижнем углу.', 'A - лицо чертежа, B - оборот (деталь перевернута слева направо). Сквозные отверстия есть на обеих сторонах, сверлить один раз.', 'Слой CONTOUR - контур вместе с вырезами под петли.', 'Слой DRILL_D5_T12 - сверление в пласть: диаметр 5, глубина 12. THRU - насквозь.', 'Слой EDGE_D8_T34_Z9 - сверление в торец: диаметр 8, глубина 34, центр в 9 мм от пласти.', 'Слой INFO - номер, размер, количество. На станок не отправлять.', '', 'РАСКРОЙ, папка raskroy', `Детали в пильном размере, без кромки, пропил ${C.KERF} мм. Слои PARTS, CUTS (резы), TRIM (обрезка края), SHEET (лист).`, '', 'Перед серией проверьте на обрезке одну деталь.', '', ['Файл', '№', 'Деталь', 'Плита', 'Штук', 'Отверстий'].join('\t'), ...T.map(r => r.join('\t'))].join('\r\n')]);
  return F;
}

/* ---------- 3D: метры, начало на полу по центру шкафа ---------- */
const LIN = v => { v /= 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }, rgb = h => [1, 3, 5].map(i => r5(LIN(parseInt(h.slice(i, i + 2), 16))));
const X3 = { handle: ['Ручка', 'K'], leg: ['Опора', 'K'], bar: ['Штанга', 'S'], sock: ['Розетки', 'W'], wire: ['Вывод провода', 'K'] }, STEP = .1, END = 12;
const ez = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
// доля открытия в момент t: сначала двери, потом ящики по очереди, обратно в том же порядке
const phase = (id, t) => id[0] === 'd' ? ez((t - 1) / 1.6) * (1 - ez((t - 9.4) / 1.6)) : (i => ez((t - 3 - i * .22) / 1.1) * (1 - ez((t - 6.6 - i * .22) / 1.1)))(+id[2]);
function box3(B, q, org) { // 24 вершины: рисунок вдоль длины детали, как в 3D на портале
  const lo = [B[0], B[1], -(B[2] + B[5])], hi = [B[0] + B[3], B[1] + B[4], -B[2]], P = [], N = [], U = [], I = [], ax = q.ax ? 'xyd'.indexOf(q.ax[0]) : 1, wall = q.layer === 'panel', off = wall ? 0 : (q.n || 0) * 211 % 900;
  for (let a = 0; a < 3; a++) for (const s of [1, -1]) { const u = (a + 1) % 3, v = (a + 2) % 3, k = P.length / 3, o = [0, 1, 2].filter(i => i !== a), l = o.includes(ax) ? ax : o[0], w = o.find(i => i !== l);
    for (const [i, j] of s > 0 ? [[0, 0], [1, 0], [1, 1], [0, 1]] : [[0, 0], [0, 1], [1, 1], [1, 0]]) { const p = [0, 0, 0]; p[a] = s > 0 ? hi[a] : lo[a]; p[u] = i ? hi[u] : lo[u]; p[v] = j ? hi[v] : lo[v]; P.push(...p.map((c, n) => r5((c - org[n]) / 1000))); N.push(...[0, 1, 2].map(n => n === a ? s : 0)); U.push(r5((p[w] + off) / 1300), r5((p[l] + (wall ? 40 : off)) / 1300)); } I.push(k, k + 1, k + 2, k, k + 2, k + 3); }
  return { P, N, U, I };
}
function parts3(b, all) {
  const G = {}, O = [], skip = l => !all && (l === 'panel' || l === 'tumba'), of = m => { if (!m || m.id === 'n') return ''; if (!G[m.id]) G[m.id] = { id: m.id, m, o: m.t === 'door' ? [m.px, 0, 0] : [0, 0, 0] }; return m.id; };
  const put = (q, name, mat, bx) => { const g = of(q.move), org = g ? G[g].o : [0, 0, 0], S = { P: [], N: [], U: [], I: [] }; for (const B of bx) { const c = box3(B, q, org), k = S.P.length / 3; S.P.push(...c.P); S.N.push(...c.N); S.U.push(...c.U); S.I.push(...c.I.map(i => i + k)); } O.push({ name, mat, g, S }); };
  for (const q of b.parts) if (!skip(q.layer)) put(q, `${q.n} ${q.name}`, q.mat, C.boxes(q)); for (const e of b.m.extra) if (all || !['sock', 'wire'].includes(e.k)) put(e, X3[e.k][0], X3[e.k][1], [e.box]);
  return { G: Object.values(G), O, root: [-b.W / 2000, 0, C.DEEP / 2000] };
}
const MATS = t => { t = t || {}; const p = (k, h, r, m) => ({ k, rgb: t[k] ? rgb(t[k]) : h ? rgb(h) : [1, 1, 1], tex: !h && !t[k], r, m: m || 0 }); return [p('F', '#ecddc8', .5), p('B', '#707070', .55), p('D', '', .62), p('H', '#7a7a7a', .85), p('K', '#1b1a19', .45), p('S', '#c4c6c8', .25, .9), p('W', '#f4f3f0', .4)]; };
const NM = { F: 'Ваниль 1301', B: 'Антрацит', D: 'Дуб K537', H: 'ХДФ', K: 'Черный', S: 'Сталь', W: 'Белый' }, TT = [...Array(Math.round(END / STEP) + 1)].map((_, i) => r5(i * STEP)), GN = { dl: 'Левая дверь', dr: 'Правая дверь' };
const gname = g => GN[g.id] || `Ящик ${+g.id[2] + 1} ${g.id[1] === '0' ? 'слева' : 'справа'}`;

function glb(b, jpg, o) {
  o = o || {}; const M = parts3(b, o.all), used = MATS(o.tint).filter(m => M.O.some(q => q.mat === m.k)), bin = [], J = { asset: { version: '2.0', generator: 'garderob portal' }, scene: 0, scenes: [{ name: 'Гардероб', nodes: [0] }], nodes: [{ name: 'Гардероб', translation: M.root, children: [] }], meshes: [], accessors: [], bufferViews: [], buffers: [], materials: [], animations: [] }; let at = 0;
  const view = (a, tg) => { const u = a instanceof Uint8Array ? a : new Uint8Array(a.buffer); while (at % 4) { bin.push(new Uint8Array(1)); at++; } J.bufferViews.push(Object.assign({ buffer: 0, byteOffset: at, byteLength: u.length }, tg ? { target: tg } : {})); bin.push(u); at += u.length; return J.bufferViews.length - 1; };
  const acc = (arr, type, n, tg, mm) => { const a = { bufferView: view(arr, tg), componentType: arr instanceof Uint16Array ? 5123 : 5126, count: arr.length / n, type }; if (mm) { a.min = []; a.max = []; for (let k = 0; k < n; k++) { let x = 1e9, y = -1e9; for (let i = k; i < arr.length; i += n) { x = Math.min(x, arr[i]); y = Math.max(y, arr[i]); } a.min.push(x); a.max.push(y); } } J.accessors.push(a); return J.accessors.length - 1; };
  if (used.some(m => m.tex)) { J.images = [{ bufferView: view(jpg), mimeType: 'image/jpeg', name: 'dub' }]; J.samplers = [{ magFilter: 9729, minFilter: 9987, wrapS: 33648, wrapT: 33648 }]; J.textures = [{ sampler: 0, source: 0 }]; }
  for (const m of used) J.materials.push({ name: NM[m.k], pbrMetallicRoughness: Object.assign({ baseColorFactor: [...m.rgb, 1], roughnessFactor: m.r, metallicFactor: m.m }, m.tex ? { baseColorTexture: { index: 0 } } : {}) });
  const node = n => { J.nodes.push(n); return J.nodes.length - 1; }, at0 = J.nodes[0].children, gi = {};
  for (const g of M.G) { gi[g.id] = node({ name: gname(g), translation: g.o.map(v => v / 1000), children: [] }); at0.push(gi[g.id]); }
  for (const q of M.O) { const S = q.S, uv = new Float32Array(S.U); for (let i = 1; i < uv.length; i += 2) uv[i] = 1 - uv[i]; J.meshes.push({ name: q.name, primitives: [{ attributes: { POSITION: acc(new Float32Array(S.P), 'VEC3', 3, 34962, 1), NORMAL: acc(new Float32Array(S.N), 'VEC3', 3, 34962), TEXCOORD_0: acc(uv, 'VEC2', 2, 34962) }, indices: acc(new Uint16Array(S.I), 'SCALAR', 1, 34963), material: used.findIndex(m => m.k === q.mat) }] }); (q.g ? J.nodes[gi[q.g]].children : at0).push(node({ name: q.name, mesh: J.meshes.length - 1 })); }
  const A = { name: 'Открыть и закрыть', channels: [], samplers: [] }, tm = acc(new Float32Array(TT), 'SCALAR', 1, 0, 1);
  for (const g of M.G) { const door = g.m.t === 'door', v = TT.flatMap(t => { const k = phase(g.id, t); if (door) { const a = -g.m.dir * k * 1.6 / 2; return [0, Math.sin(a), 0, Math.cos(a)]; } return [(g.o[0] + g.m.dir * g.m.dist * k) / 1000, 0, 0]; }); A.samplers.push({ input: tm, output: acc(new Float32Array(v), door ? 'VEC4' : 'VEC3', door ? 4 : 3), interpolation: 'LINEAR' }); A.channels.push({ sampler: A.samplers.length - 1, target: { node: gi[g.id], path: door ? 'rotation' : 'translation' } }); }
  J.animations.push(A); while (at % 4) { bin.push(new Uint8Array(1)); at++; } J.buffers.push({ byteLength: at }); let js = utf(JSON.stringify(J)); if (js.length % 4) { const p = new Uint8Array(js.length + 4 - js.length % 4).fill(32); p.set(js); js = p; }
  const out = new Uint8Array(28 + js.length + at), d = new DataView(out.buffer); [0x46546C67, 2, out.length, js.length, 0x4E4F534A].forEach((v, i) => d.setUint32(i * 4, v, true)); out.set(js, 20); d.setUint32(20 + js.length, at, true); d.setUint32(24 + js.length, 0x004E4942, true); let p = 28 + js.length; for (const a of bin) { out.set(a, p); p += a.length; } return out;
}

function usdz(b, jpg, o) {
  o = o || {}; const M = parts3(b, o.all), used = MATS(o.tint).filter(m => M.O.some(q => q.mat === m.k)), F = 24, vec = (a, n) => { const r = []; for (let i = 0; i < a.length; i += n) r.push('(' + a.slice(i, i + n).join(', ') + ')'); return '[' + r.join(', ') + ']'; };
  // детали одной группы и материала сливаются в одну сетку: телефону легче
  const mesh = (g, m) => { const S = { P: [], N: [], U: [], I: [] }; for (const q of M.O) if (q.g === g && q.mat === m.k) { const k = S.P.length / 3; S.P.push(...q.S.P); S.N.push(...q.S.N); S.U.push(...q.S.U); for (let i = 0; i < q.S.P.length / 3; i++) S.I.push(i + k); } if (!S.P.length) return '';
    return `def Xform "p_${m.k}"\n{\ndef Mesh "m_${m.k}" (\n prepend apiSchemas = ["MaterialBindingAPI"]\n)\n{\n int[] faceVertexCounts = [${Array(S.I.length / 4).fill(4).join(', ')}]\n int[] faceVertexIndices = [${S.I.join(', ')}]\n rel material:binding = </Garderob/Looks/${m.k}>\n normal3f[] normals = ${vec(S.N, 3)} (\n  interpolation = "vertex"\n )\n point3f[] points = ${vec(S.P, 3)}\n texCoord2f[] primvars:st = ${vec(S.U, 2)} (\n  interpolation = "vertex"\n )\n uniform token subdivisionScheme = "none"\n}\n}\n`; };
  const smp = f => '{\n' + TT.map(t => `  ${r5(t * F)}: ${f(t)},`).join('\n') + '\n }', grp = g => { const door = g.m.t === 'door', o3 = g.o.map(v => r5(v / 1000)); return `def Xform "g_${g.id}"\n{\n${door ? ` double3 xformOp:translate = (${o3.join(', ')})\n float xformOp:rotateY.timeSamples = ${smp(t => r5(-g.m.dir * phase(g.id, t) * 1.6 * 180 / Math.PI))}\n uniform token[] xformOpOrder = ["xformOp:translate", "xformOp:rotateY"]` : ` double3 xformOp:translate.timeSamples = ${smp(t => `(${r5(g.m.dir * g.m.dist * phase(g.id, t) / 1000)}, 0, 0)`)}\n uniform token[] xformOpOrder = ["xformOp:translate"]`}\n${used.map(m => mesh(g.id, m)).join('')}}\n`; };
  const look = m => { const P = `/Garderob/Looks/${m.k}`; return `def Material "${m.k}"\n{\n token outputs:surface.connect = <${P}/Surface.outputs:surface>\n def Shader "Surface"\n {\n  uniform token info:id = "UsdPreviewSurface"\n  color3f inputs:diffuseColor${m.tex ? `.connect = <${P}/Tex.outputs:rgb>` : ` = (${m.rgb.join(', ')})`}\n  float inputs:metallic = ${m.m}\n  float inputs:roughness = ${m.r}\n  int inputs:useSpecularWorkflow = 0\n  token outputs:surface\n }\n${m.tex ? ` def Shader "St"\n {\n  uniform token info:id = "UsdPrimvarReader_float2"\n  string inputs:varname = "st"\n  float2 outputs:result\n }\n def Shader "Tex"\n {\n  uniform token info:id = "UsdUVTexture"\n  asset inputs:file = @textures/dub.jpg@\n  token inputs:sourceColorSpace = "sRGB"\n  float2 inputs:st.connect = <${P}/St.outputs:result>\n  token inputs:wrapS = "mirror"\n  token inputs:wrapT = "mirror"\n  float3 outputs:rgb\n }\n` : ''}}\n`; };
  const a = `#usda 1.0\n(\n defaultPrim = "Garderob"\n endTimeCode = ${END * F}\n framesPerSecond = ${F}\n metersPerUnit = 1\n startTimeCode = 0\n timeCodesPerSecond = ${F}\n upAxis = "Y"\n)\n\ndef Xform "Garderob" (\n kind = "component"\n)\n{\ndef Xform "Body"\n{\n double3 xformOp:translate = (${M.root.map(r5).join(', ')})\n uniform token[] xformOpOrder = ["xformOp:translate"]\n${used.map(m => mesh('', m)).join('')}${M.G.map(grp).join('')}}\ndef Scope "Looks"\n{\n${used.map(look).join('')}}\n}\n`;
  return zip([['model.usda', a], ...(used.some(m => m.tex) ? [['textures/dub.jpg', jpg]] : [])], 64);
}
const api = { zip, crc, cnc, part, sheet, outline, layer, glb, usdz, phase, END };
if (typeof module !== 'undefined') module.exports = api; else root.Out = api;
})(this);
