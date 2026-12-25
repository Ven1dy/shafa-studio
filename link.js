/* Ссылки на проект и QR-коды: деталь, раздел, размеры ниши, полки и примерка цвета записаны в адресе после # */
window.Link = (() => {
/* ---------- QR-код: байтовый режим, версии 1-12, коррекция L или M ---------- */
const EC = { L: [[7, 10, 15, 20, 26, 18, 20, 24, 30, 18, 20, 24], [1, 1, 1, 1, 1, 2, 2, 2, 2, 4, 4, 4], 1], M: [[10, 16, 26, 18, 24, 16, 18, 22, 22, 26, 30, 22], [1, 1, 1, 2, 2, 4, 4, 4, 5, 5, 5, 8], 0] };
const raw = v => { let r = (16 * v + 128) * v + 64; if (v >= 2) { const a = Math.floor(v / 7) + 2; r -= (25 * a - 10) * a - 55; if (v >= 7) r -= 36; } return r; };
const room = (v, e) => (raw(v) >> 3) - EC[e][0][v - 1] * EC[e][1][v - 1];
const mul = (x, y) => { let z = 0; for (let i = 7; i >= 0; i--) { z = z << 1 ^ (z >>> 7) * 0x11d; z ^= (y >>> i & 1) * x; } return z; };
const poly = n => { const r = Array(n).fill(0); r[n - 1] = 1; let k = 1; for (let i = 0; i < n; i++) { for (let j = 0; j < n; j++) { r[j] = mul(r[j], k); if (j + 1 < n) r[j] ^= r[j + 1]; } k = mul(k, 2); } return r; };
const rest = (d, g) => { const r = g.map(() => 0); for (const b of d) { const f = b ^ r.shift(); r.push(0); g.forEach((c, i) => r[i] ^= mul(c, f)); } return r; };
const align = v => { if (v === 1) return []; const k = Math.floor(v / 7) + 2, st = Math.ceil((v * 4 + 4) / (k * 2 - 2)) * 2, r = [6]; for (let p = v * 4 + 10; r.length < k; p -= st) r.splice(1, 0, p); return r; };
const MASK = [(x, y) => (x + y) % 2, (x, y) => y % 2, x => x % 3, (x, y) => (x + y) % 3, (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2, (x, y) => x * y % 2 + x * y % 3, (x, y) => (x * y % 2 + x * y % 3) % 2, (x, y) => ((x + y) % 2 + x * y % 3) % 2];
function qr(text, level) {
  const data = [...new TextEncoder().encode(text)]; let e = level || 'M', v = 1; while (v <= 12 && data.length + (v < 10 ? 2 : 3) > room(v, e)) v++; if (v > 12) throw new Error('Ссылка слишком длинная для QR-кода');
  // биты: режим, длина, данные, добивка
  const bits = [], put = (x, n) => { for (let i = n - 1; i >= 0; i--) bits.push(x >>> i & 1); }, cap = room(v, e) * 8; put(4, 4); put(data.length, v < 10 ? 8 : 16); data.forEach(b => put(b, 8)); put(0, Math.min(4, cap - bits.length)); put(0, (8 - bits.length % 8) % 8); for (let p = 0xec; bits.length < cap; p ^= 0xfd) put(p, 8);
  const code = []; for (let i = 0; i < bits.length; i += 8) code.push(parseInt(bits.slice(i, i + 8).join(''), 2));
  const nb = EC[e][1][v - 1], ne = EC[e][0][v - 1], all = raw(v) >> 3, short = nb - all % nb, sl = Math.floor(all / nb), g = poly(ne), B = []; for (let i = 0, k = 0; i < nb; i++) { const d = code.slice(k, k + sl - ne + (i < short ? 0 : 1)); k += d.length; const c = rest(d, g); if (i < short) d.push(-1); B.push(d.concat(c)); }
  const out = []; for (let i = 0; i < B[0].length; i++) B.forEach(b => { if (b[i] >= 0) out.push(b[i]); });
  const n = v * 4 + 17, m = Array.from({ length: n }, () => Array(n).fill(0)), fn = m.map(r => r.slice()), set = (x, y, d) => { if (x >= 0 && y >= 0 && x < n && y < n) { m[y][x] = d ? 1 : 0; fn[y][x] = 1; } };
  for (let i = 0; i < n; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
  for (const [cx, cy] of [[3, 3], [n - 4, 3], [3, n - 4]]) for (let y = -4; y <= 4; y++) for (let x = -4; x <= 4; x++) { const d = Math.max(Math.abs(x), Math.abs(y)); set(cx + x, cy + y, d !== 2 && d !== 4); }
  const al = align(v), z = al.length - 1; al.forEach((ax, i) => al.forEach((ay, j) => { if (!i && !j || !i && j === z || i === z && !j) return; for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) set(ax + x, ay + y, Math.max(Math.abs(x), Math.abs(y)) !== 1); }));
  const format = k => { const d = EC[e][2] << 3 | k; let r = d; for (let i = 0; i < 10; i++) r = r << 1 ^ (r >>> 9) * 0x537; const b = (d << 10 | r) ^ 0x5412, q = i => b >>> i & 1; for (let i = 0; i < 6; i++) set(8, i, q(i)); set(8, 7, q(6)); set(8, 8, q(7)); set(7, 8, q(8)); for (let i = 9; i < 15; i++) set(14 - i, 8, q(i)); for (let i = 0; i < 8; i++) set(n - 1 - i, 8, q(i)); for (let i = 8; i < 15; i++) set(8, n - 15 + i, q(i)); set(8, n - 8, 1); };
  format(0); if (v >= 7) { let r = v; for (let i = 0; i < 12; i++) r = r << 1 ^ (r >>> 11) * 0x1f25; const b = v << 12 | r; for (let i = 0; i < 18; i++) { const a = n - 11 + i % 3, c = Math.floor(i / 3); set(a, c, b >>> i & 1); set(c, a, b >>> i & 1); } }
  let i = 0; for (let r = n - 1; r >= 1; r -= 2) { if (r === 6) r = 5; for (let k = 0; k < n; k++) for (let j = 0; j < 2; j++) { const x = r - j, y = (r + 1 & 2) === 0 ? n - 1 - k : k; if (!fn[y][x] && i < out.length * 8) { m[y][x] = out[i >>> 3] >>> 7 - (i & 7) & 1; i++; } } }
  const flip = f => { for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (!fn[y][x] && !f(x, y)) m[y][x] ^= 1; };
  // штраф: длинные полосы, квадраты 2 x 2, рисунок угловой метки, перекос по яркости
  const cost = () => { let s = 0, dark = 0; const line = f => { let run = 0, was = -1, t = ''; for (let k = 0; k < n; k++) { const c = f(k); t += c; if (c === was) { run++; if (run === 5) s += 3; else if (run > 5) s++; } else { was = c; run = 1; } } for (const w of ['10111010000', '00001011101']) for (let p = t.indexOf(w); p >= 0; p = t.indexOf(w, p + 1)) s += 40; };
    for (let y = 0; y < n; y++) { line(k => m[y][k]); line(k => m[k][y]); for (let x = 0; x < n; x++) { dark += m[y][x]; if (x && y && m[y][x] === m[y - 1][x] && m[y][x] === m[y][x - 1] && m[y][x] === m[y - 1][x - 1]) s += 3; } } return s + Math.floor(Math.abs(dark * 20 - n * n * 10) / (n * n)) * 10; };
  let best = 0, low = 1e9; MASK.forEach((f, k) => { flip(f); format(k); const c = cost(); if (c < low) { low = c; best = k; } flip(f); }); flip(MASK[best]); format(best); return { n, v, m };
}
/* Код одним контуром, поле вокруг pad модулей */
function svg(text, pad, level, cls) { const q = qr(text, level); let d = ''; q.m.forEach((r, y) => { for (let x = 0; x < q.n; x++) if (r[x]) { let w = 1; while (r[x + w]) w++; d += `M${x} ${y}h${w}v1h-${w}z`; x += w; } }); return `<svg class="${cls || 'qr'}" viewBox="${-pad} ${-pad} ${q.n + 2 * pad} ${q.n + 2 * pad}" shape-rendering="crispEdges" role="img" aria-label="QR-код"><path d="M${-pad} ${-pad}h${q.n + 2 * pad}v${q.n + 2 * pad}h-${q.n + 2 * pad}z" fill="#fff"/><path d="${d}" fill="#000"/></svg>`; }

/* ---------- адрес ---------- */
const HOME = 'https://ven1dy.github.io/shafa-studio/', web = !window.claude && location.protocol === 'https:' && location.hostname.endsWith('.github.io'), base = web ? location.origin + location.pathname.replace(/index\.html$/, '') : HOME;
const RU = 'абвгд', LA = 'abcde', code = k => k.replace(/[а-д]/, c => LA[RU.indexOf(c)]), key = k => k.replace(/[a-e]/, c => RU[LA.indexOf(c)]), same = (a, b) => String(a) === String(b);
/* o: { part, tab, n, p: размеры, d: исходные размеры, tint }. Исходные размеры в адрес не пишутся: ссылка без них всегда означает исходный проект */
function url(o) { const r = [], { p, d } = o; if (o.part) r.push(code(o.part)); else if (o.tab) r.push('v=' + o.tab); if (o.n) r.push('n=' + o.n);
  const std = p && same(p.S[0], d.S[0]) && same(p.S[1], d.S[1]); if (p && !(std && p.niche === d.niche && p.H === d.H && p.P === d.P)) r.push('c=' + [p.niche, p.H, p.P, ...(std ? [] : same(p.S[0], p.S[1]) ? [p.S[0].join('_')] : p.S.map(l => l.join('_')))].join('-'));
  const t = Object.entries(o.tint || {}).map(([k, v]) => k + '.' + v); if (t.length) r.push('t=' + t.join('-')); return base + (r.length ? '#' + r.join('&') : ''); }
function parse(hash) { const h = hash.replace(/^#/, ''); if (!/^\d+[a-e]?(&|$)|^[vcnt]=/.test(h)) return null; const o = { tint: {} };
  for (const s of h.split('&')) { let m; if (/^\d+[a-e]?$/.test(s)) o.part = key(s); else if ((m = /^v=([a-z]+)$/.exec(s))) o.tab = m[1]; else if ((m = /^n=(\d{1,4})$/.exec(s))) o.n = +m[1];
    else if (/^c=/.test(s)) { const q = s.slice(2).split('-'), l = q.slice(3).map(x => x === '' ? [] : x.split('_').map(Number)); if (q.length < 3 || q.length > 5 || q.slice(0, 3).some(x => !(+x > 0)) || l.some(x => x.some(y => !(y > 0)))) o.bad = true; else o.p = { niche: +q[0], H: +q[1], P: +q[2], S: l.length ? [l[0], l[1] || l[0].slice()] : null }; }
    else if (/^t=/.test(s)) s.slice(2).split('-').forEach(x => { const m = /^([FBD])\.(oak|[0-9a-f]{6})$/.exec(x); if (m) o.tint[m[1]] = m[2]; }); }
  return o; }

/* ---------- работа без интернета: только на открытой странице ---------- */
let saved = false; const onSave = [];
if (window.isSecureContext && !window.claude && navigator.serviceWorker && (web || /[?&]offline=1/.test(location.search))) { document.head.insertAdjacentHTML('beforeend', '<link rel="manifest" href="manifest.webmanifest"><link rel="apple-touch-icon" href="icon-192.png">'); addEventListener('load', () => navigator.serviceWorker.register('sw.js').then(() => navigator.serviceWorker.ready).then(() => { saved = true; onSave.forEach(f => f()); }).catch(() => {})); }
return { qr, svg, url, parse, code, key, get saved() { return saved; }, onSave(f) { onSave.push(f); } };
})();
