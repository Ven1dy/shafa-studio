/* Режим "Цех": крупные подсказки по одному резу для работы у станка. И поиск по порталу. */
window.Shop = (() => {
const $ = i => document.getElementById(i), { f1, esc, ink } = Draw, K = WC.KERF, r0 = v => Math.round(v * 10) / 10;
/* Какую заготовку делит каждый рез и сколько выставить на упоре. Пропил идет сразу за размером, у обрезки левого и верхнего края перед ним. */
function plan(s, k) {
  const m = WC.MAT[k]; let R = [{ x: 0, y: 0, w: m.L, h: m.W }]; const out = [];
  s.cuts.forEach((c, i) => { const pos = c.v ? c.x : c.y, e = .06, near = c.trim && pos < 50, j = R.findIndex(r => c.v ? pos > r.x + e && pos < r.x + r.w + e && c.y > r.y - e - WC.TRIM - 1 && c.y < r.y + r.h : pos > r.y + e && pos < r.y + r.h + e && c.x > r.x - e - WC.TRIM - 1 && c.x < r.x + r.w); if (j < 0) { out.push(null); return; }
    const r = R[j], a = c.v ? { x: r.x, y: r.y, w: pos - r.x, h: r.h } : { x: r.x, y: r.y, w: r.w, h: pos - r.y }, g = near ? 0 : K, d = c.v ? { x: pos + g, y: r.y, w: r.x + r.w - pos - g, h: r.h } : { x: r.x, y: pos + g, w: r.w, h: r.y + r.h - pos - g };
    R.splice(j, 1, ...(c.trim ? [near ? d : a] : [a, d].filter(q => q.w > .5 && q.h > .5)));
    out.push({ r, size: r0(near ? pos - (c.v ? r.x : r.y) : c.trim ? (c.v ? r.x + r.w : r.y + r.h) - pos : c.v ? a.w : a.h), free: s.put.filter(q => q.done === i + 1) }); });
  return out;
}
let H = null, L = [], cur = 0, n = 0, P = [], lock = null, voice = false;
const key = () => 'saw-' + H.key(L[cur]).slice(4), D = () => $('shop');
const save = () => { Store.set(key(), n || null); const k = H.key(L[cur]), all = L[cur].s.cuts.length; if (n >= all && !Store.has(k)) Store.set(k, true); if (n < all && Store.has(k)) Store.set(k, false); };
const word = c => c.trim ? 'Обрезка края' : c.v ? 'Поперек листа' : 'Вдоль листа';
function tell() { if (!voice || !window.speechSynthesis) return; const c = L[cur].s.cuts[n], p = P[n]; speechSynthesis.cancel(); const f = n ? P[n - 1].free.map(q => q.n) : [], t = `${f.length ? 'Отложить номер ' + f.join(', ') + '. ' : ''}${c ? `Рез ${n + 1}. ${word(c)}. ${c.trim ? 'Снять' : 'Упор'} ${f1(p.size)} миллиметров.` : 'Лист раскроен.'}`, u = new SpeechSynthesisUtterance(t); u.lang = 'ru-RU'; u.rate = .95; speechSynthesis.speak(u); }
function draw() {
  const { k, i, s } = L[cur], m = WC.MAT[k], c = s.cuts[n], p = P[n], all = s.cuts.length, last = n ? P[n - 1].free : [], names = q => { const g = {}; q.forEach(x => g[x.n] = (g[x.n] || 0) + 1); return Object.keys(g).map(x => { const r = H.rows()[x - 1]; return `<li><b>№${x}</b> ${esc(r.name)}, ${f1(r.cL)} x ${f1(r.cW)}${g[x] > 1 ? `, ${g[x]} шт.` : ''}</li>`; }).join(''); };
  let h = `<rect width="${m.L}" height="${m.W}" fill="#3a3c3f"/>`;
  if (p) h += `<rect x="${p.r.x}" y="${p.r.y}" width="${p.r.w}" height="${p.r.h}" fill="${k === 'D' ? 'url(#txD)' : `var(--${k})`}"/>`;
  s.put.forEach(q => { const on = q.done <= n, v = q.h > q.w, t = '№' + q.n, a = Math.min(q.w, q.h), fs = Math.min(120, a * .62, Math.max(q.w, q.h) / (t.length * .62)), cx = q.x + q.w / 2, cy = q.y + q.h / 2, inR = p && q.x > p.r.x - 1 && q.y > p.r.y - 1 && q.x + q.w < p.r.x + p.r.w + 1 && q.y + q.h < p.r.y + p.r.h + 1; h += `<rect x="${q.x}" y="${q.y}" width="${q.w}" height="${q.h}" fill="${on ? '#4c9a69' : 'none'}" stroke="${on ? '#1b1c1d' : inR ? ink(k) : '#85888c'}" stroke-width="${on ? 6 : 3}" ${on ? '' : 'stroke-dasharray="16 12" opacity=".75"'}/><text x="${cx}" y="${cy}" font-size="${fs}" fill="${on ? '#fff' : inR ? ink(k) : '#a5a8ac'}" text-anchor="middle" dominant-baseline="central"${v ? ` transform="rotate(-90 ${cx} ${cy})"` : ''}>${t}</text>`; });
  if (c && p) { const r = p.r, x2 = c.x + (c.v ? 0 : c.len), y2 = c.y + (c.v ? c.len : 0); h += `<rect x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}" fill="none" stroke="#ffb765" stroke-width="10"/>`;
    if (!c.trim) h += c.v ? `<rect x="${r.x}" y="${r.y}" width="${p.size}" height="${r.h}" fill="#ffb765" opacity=".34"/>` : `<rect x="${r.x}" y="${r.y}" width="${r.w}" height="${p.size}" fill="#ffb765" opacity=".34"/>`;
    h += `<path class="cutln" pathLength="1" d="M${c.x} ${c.y}L${x2} ${y2}" stroke="#ff3b30" stroke-width="22"/>`; }
  $('shSvg').innerHTML = `<svg viewBox="-20 -20 ${m.L + 40} ${m.W + 40}" role="img" aria-label="Лист и текущий рез">${h}</svg>`;
  $('shT').textContent = `${m.short}, лист ${i + 1} из ${L.filter(q => q.k === k).length}`; $('shP').max = all; $('shP').value = n;
  $('shN').textContent = c ? `Рез ${n + 1} из ${all}` : 'Лист раскроен'; $('shW').textContent = c ? word(c) : `Деталей ${s.put.length}`; $('shB').innerHTML = c ? `${f1(p.size)}<small>мм</small>` : '';
  $('shI').textContent = c ? c.trim ? `Снять ${f1(p.size)} мм по кромке листа, длина реза ${Math.round(c.len)} мм` : `Упор на ${f1(p.size)} мм от ${c.v ? 'левого' : 'верхнего'} края заготовки ${f1(p.r.w)} x ${f1(p.r.h)}, длина реза ${Math.round(c.v ? p.r.h : p.r.w)} мм` : cur < L.length - 1 ? 'Можно ставить следующий лист.' : 'Это был последний лист.';
  $('shF').innerHTML = last.length ? `<b>${c ? 'Готово после прошлого реза, отложить и наклеить бирку:' : 'Последние детали:'}</b><ul>${names(last)}</ul>` : '';
  $('shBack').disabled = !n; $('shGo').textContent = c ? 'Рез сделан' : cur < L.length - 1 ? 'Следующий лист' : 'Закрыть';
}
async function awake(on) { try { if (on && navigator.wakeLock) lock = await navigator.wakeLock.request('screen'); else if (lock) { await lock.release(); lock = null; } } catch (e) { lock = null; } }
function load(i) { cur = i; P = plan(L[i].s, L[i].k); n = Math.max(0, Math.min(L[i].s.cuts.length, Store.has(H.key(L[i])) ? 1e9 : Store.num(key(), 0))); draw(); }
function open(i) { L = H.list(); load(i); if (!D().open) D().showModal(); awake(true); tell(); $('shGo').focus(); }
function step(d) { const all = L[cur].s.cuts.length; if (d > 0 && n >= all) { if (cur < L.length - 1) { load(cur + 1); tell(); } else D().close(); return; } n = Math.max(0, Math.min(all, n + d)); save(); draw(); tell(); }
$('shGo').onclick = () => step(1); $('shBack').onclick = () => step(-1); $('shX').onclick = () => D().close(); D().addEventListener('close', () => { awake(false); if (window.speechSynthesis) speechSynthesis.cancel(); H.done(cur); });
$('shV').hidden = !window.speechSynthesis; $('shV').onclick = e => { voice = !voice; e.currentTarget.setAttribute('aria-pressed', voice); if (voice) tell(); else speechSynthesis.cancel(); };
D().addEventListener('keydown', e => { if (e.code === 'ArrowRight') step(1); else if (e.code === 'ArrowLeft') step(-1); else return; e.preventDefault(); }); document.addEventListener('visibilitychange', () => { if (!document.hidden && D().open) awake(true); });

/* ---------- поиск ---------- */
let items = [], hit = [], at = 0; const norm = s => s.toLowerCase().replace(/\u0451/g, '\u0435').replace(/[xх*]/g, 'x');
function show() { const q = norm($('fq').value).split(/\s+/).filter(Boolean); hit = items.filter(x => q.every(w => x.s.includes(w))); if (q.length) hit = hit.map((x, i) => [x, i, norm(x.t).startsWith(q[0]) || x.n === q[0].replace('№', '') ? 0 : norm(x.t).includes(q[0]) ? 1 : 2]).sort((a, b) => a[2] - b[2] || a[1] - b[1]).map(x => x[0]); hit = hit.slice(0, 40); at = 0; let g = ''; $('fl').innerHTML = hit.map((x, i) => `${x.g !== g && !q.length ? `<h3>${g = x.g}</h3>` : ''}<button role="option" id="fo${i}" data-i="${i}" aria-selected="${!i}"><b>${x.n ? '№' + x.n : ''}</b><span>${esc(x.t)}<small>${esc(x.d || '')}</small></span><i>${x.g}</i></button>`).join('') || '<p class="mut">Ничего не найдено. Можно искать по номеру, названию или размеру.</p>'; $('fq').setAttribute('aria-activedescendant', 'fo0'); }
const mark = d => { if (!hit.length) return; at = (at + d + hit.length) % hit.length; document.querySelectorAll('#fl button').forEach((x, i) => { x.setAttribute('aria-selected', i === at); if (i === at) x.scrollIntoView({ block: 'nearest' }); }); $('fq').setAttribute('aria-activedescendant', 'fo' + at); };
const run = i => { const x = hit[i]; if (!x) return; $('find').close(); x.f(); };
function find() { if ($('shop').open || $('help').open) return; items = H.search().map(x => Object.assign(x, { s: norm([x.n ? '№' + x.n : '', x.n || '', x.t, x.d || '', x.g].join(' ')) })); $('fq').value = ''; show(); if (!$('find').open) $('find').showModal(); $('fq').focus(); }
$('fq').oninput = show; $('fq').addEventListener('keydown', e => { if (e.key === 'ArrowDown') mark(1); else if (e.key === 'ArrowUp') mark(-1); else if (e.key === 'Enter') run(at); else return; e.preventDefault(); }); $('fl').onclick = e => { const x = e.target.closest('[data-i]'); if (x) run(+x.dataset.i); };
$('bFind').onclick = find; $('find').onclick = e => { if (e.target === $('find')) $('find').close(); }; addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.code === 'KeyK') { e.preventDefault(); $('find').open ? $('find').close() : find(); } });
return { init(h) { H = h; }, open, plan };
})();
