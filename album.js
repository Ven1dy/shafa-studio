/* Альбом чертежей: страницы А4, книга с перелистыванием, содержание миниатюрами, печать. Собирается при первом открытии вкладки. */
window.Album = (() => {
const $ = i => document.getElementById(i), { f1, esc, col } = Draw, C = WC, MK = C.MK, nf = (v, d) => v.toFixed(d === undefined ? 1 : d).replace('.', ',');
let D = null, dirty = { a: true, l: true }, doc = 'a', done = {}, pages = [];

/* ---------- чертежные помощники ---------- */
const dimH = (a, b, y, t, F, k) => `<path d="M${a} ${y}H${b}M${a} ${y - F * .35}v${F * .7}M${b} ${y - F * .35}v${F * .7}" stroke="#222325" stroke-width="${F * .07}" fill="none"/><text x="${(a + b) / 2}" y="${y - F * .32 * (k || 1) - (k < 0 ? -F * .2 : 0)}" font-size="${F}" text-anchor="middle" fill="#222325"${k < 0 ? ' dominant-baseline="hanging"' : ''}>${t}</text>`;
const dimV = (a, b, x, t, F) => `<path d="M${x} ${a}V${b}M${x - F * .35} ${a}h${F * .7}M${x - F * .35} ${b}h${F * .7}" stroke="#222325" stroke-width="${F * .07}" fill="none"/><text transform="translate(${x - F * .35} ${(a + b) / 2}) rotate(-90)" font-size="${F}" text-anchor="middle" fill="#222325">${t}</text>`;
const paint = m => m === 'D' ? 'url(#txD)' : m === 'H' ? '#a9a9a9' : m ? `var(--${m})` : '#2b2c2e';
function elev(list, u, v, far) { // проекция коробок на плоскость, дальние первыми
  return list.flatMap(q => C.boxes(q).map(x => ({ q, x }))).sort((a, b) => far(b.x) - far(a.x)).map(({ q, x }) => { const [a, w] = u(x), [y, h] = v(x); return `<rect x="${a}" y="${y}" width="${w}" height="${h}" fill="${paint(q.mat)}" stroke="${q.layer === 'tumba' ? '#ecddc8' : '#222325'}" stroke-width="${q.layer === 'tumba' ? 7 : 3}"/>`; }).join('');
}
const svg = (vb, h, st) => `<svg viewBox="${vb}" style="display:block;width:100%;${st || ''}">${h}</svg>`;

/* Где деталь стоит: косоугольная проекция, деталь выделена красным */
const pj = (x, y, d) => `${Math.round(x + d * .42)} ${Math.round(-y - d * .26)}`;
const faces = b => { const [x, y, d, w, h, t] = b, X = x + w, Y = y + h, E = d + t; return `M${pj(x, y, d)}L${pj(X, y, d)}L${pj(X, Y, d)}L${pj(x, Y, d)}ZM${pj(x, Y, d)}L${pj(X, Y, d)}L${pj(X, Y, E)}L${pj(x, Y, E)}ZM${pj(X, y, d)}L${pj(X, Y, d)}L${pj(X, Y, E)}L${pj(X, y, E)}Z`; };
const inRoom = q => q.layer === 'panel' || q.layer === 'tumba';
function locDefs() { const o = $('locDefs'); if (o) o.remove(); const g = f => D.b.parts.filter(f).map(q => faces(q.box)).join('');
  document.body.insertAdjacentHTML('afterbegin', `<svg id="locDefs" width="0" height="0" style="position:absolute" aria-hidden="true"><defs><path id="locA" d="${g(q => !inRoom(q))}" fill="none" stroke="#8b8781" stroke-width="7"/><path id="locB" d="${g(inRoom)}" fill="none" stroke="#8b8781" stroke-width="6"/></defs></svg>`); }
const loc = v => { const q = D.b.parts[v.ids[0]], r = inRoom(q); return svg(r ? '-1360 -1260 1760 2110' : '-40 -3040 2240 3080', `<use href="#${r ? 'locB' : 'locA'}"/>${v.ids.map(i => `<path d="${faces(D.b.parts[i].box)}" fill="#c4142b" fill-opacity=".55" stroke="#8c0f1f" stroke-width="8"/>`).join('')}`, 'max-height:132px'); };

/* ---------- страницы ---------- */
const tb = (h, r) => `<table><thead><tr>${h.map(x => `<th>${x}</th>`).join('')}</tr></thead><tbody>${r.map(a => `<tr>${a.map(x => `<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
const tbn = (h, r) => tb(h, r).replace(/<tr><td>(\d+)</g, '<tr data-n="$1"><td>$1<'), mkb = (k, t) => k ? `<button class="mkb" data-k="${k}" aria-pressed="false" aria-label="${t}"></button>` : '', seal = (k, t) => k ? `<i class="seal" data-k="${k}"><b>${t}</b></i>` : '';
let lst = {};
const bk = (t, h) => `<div class="bk"><h4>${t}</h4>${h}</div>`;
const add = (sec, title, html, o) => { pages.push(Object.assign({ sec, title, html }, o)); };
function measure(blocks) { // раскладка блоков по страницам по фактической высоте
  const m = document.createElement('div'); m.className = 'pg'; $('pages').append(m); const out = [[]]; let y = 0;
  for (const h of blocks) { const e = document.createElement('div'); e.innerHTML = h; m.append(e); const H = e.offsetHeight + 18; if (y + H > 978 && out[out.length - 1].length) { out.push([]); y = 0; } out[out.length - 1].push(h); y += H; e.remove(); }
  m.remove(); return out.map(x => x.join(''));
}
function partBlock(v) {
  const r = v.row, e = r.e.map(x => C.EDGE[x].s), two = v.holes.some(h => h.f === 2);
  const key = D.key && (v.holes.length || v.cut.length) ? D.key.drill(v) : '', pg = lst[v.n] || [];
  return `<div class="bk pb" data-v="${D.b.variants.indexOf(v)}" data-no="${v.n}"><h4><span>№${v.key} ${esc(v.name)}${v.tag ? ', ' + v.tag : ''}</span>${pg.length ? `<em>раскрой: стр. ${pg.map(p => `<a data-go="${p}">${p}</a>`).join(', ')}</em>` : ''}${mkb(key, 'Просверлено')}</h4><div class="prt"><div><div class="loc">${loc(v)}</div><table>${[['Размер', `${f1(v.L)} x ${f1(v.W)} x ${v.mat === 'H' ? 3 : 18}`], ['Плита', `${C.MAT[v.mat].short}, ${v.qty} шт.`], ['Кромка', r.e.some(x => x) ? `Д ${e[0]} / ${e[1]}, Ш ${e[2]} / ${e[3]}` : 'нет']].map(x => `<tr><td>${x[0]}</td><td>${esc(x[1])}</td></tr>`).join('')}</table></div><div><div class="plan">${(two ? [1, 2] : [1]).map(f => { const d = Draw.part(v, f, { k: 1.25 }); return (two ? `<div>${f === 1 ? 'Лицо' : 'Оборот, перевернуть слева направо'}</div>` : '') + svg(`0 0 ${d.box[0]} ${d.box[1]}`, d.h, 'max-height:300px'); }).join('')}</div>
<div class="hl">${D.groups(v).map(({ h, l }) => `<div><span class="dot" style="background:${col(h.kind)}"></span><b>${C.KIND[h.kind].n}</b> Ø${f1(h.d)} x ${h.thru ? 'насквозь' : f1(h.t)}, ${esc(D.where(v, h))}: ${l.map(p => f1(p[0]) + ';' + f1(p[1])).join('&ensp;')}</div>`).join('') || 'Без сверления.'}${v.cut.length ? `<div><b>Вырезы</b> ${v.cut.map(c => `${f1(c.w)} x ${f1(c.h)} от X ${f1(c.u)}, Y ${f1(c.v)}`).join('; ')}</div>` : ''}${r.note ? `<div>${esc(r.note)}</div>` : ''}</div></div></div>${seal(key, 'Просверлено')}</div>`;
}
function views() {
  const b = D.b, W = b.W, H = b.p.H, LP = b.LP, wd = b.parts.filter(q => !inRoom(q)), rm = b.parts.filter(inRoom), hd = b.m.extra.filter(e => e.k === 'handle' || e.k === 'bar').map(e => Object.assign({ mat: '' }, e));
  const fx = x => [x[0], x[3]], fy = x => [-x[1] - x[4], x[4]], far = x => x[2], F = 78, body = wd.filter(q => !['doors', 'glux', 'falsh'].includes(q.layer) && q.code !== 'nak');
  const fr = (l, dims) => svg(`-330 ${-H - 260} ${W + 520} ${H + 420}`, elev(l, fx, fy, far) + dims, 'max-height:520px');
  const a = fr([...wd, ...hd.filter(e => e.k === 'handle')], dimH(0, W, -H - 90, W, F) + dimV(-H, 0, -190, H, F) + dimV(-2100, 0, -60, 2100, F) + dimV(-H, -2100, -60, H - 2100, F) + dimH(0, 400, 110, 400, F) + dimH(400, W - 400, 110, W - 800, F) + dimH(W - 400, W, 110, 400, F));
  const c = fr([...body, ...hd.filter(e => e.k === 'bar')], dimH(0, W, -H - 90, W, F) + b.p.S.map((l, i) => i && String(l) === String(b.p.S[0]) ? '' : [1010, ...l].map(y => `<text x="${i ? W + 20 : -20}" y="${-y}" font-size="${F * .8}" text-anchor="${i ? 'start' : 'end'}" fill="#222325">${y}</text>`).join('')).join('') + dimV(-2100, 0, -230, 2100, F));
  const s = svg(`-240 -1420 ${LP + 420} 1640`, elev(rm, x => [x[2] + LP, x[5]], x => [-x[1] - x[4], x[4]], x => -x[0]) + dimH(0, b.p.P, -1270, b.p.P, F) + dimH(b.p.P, b.p.P + 1718, -1270, 1718, F) + dimH(LP - 727, LP, -1270, 727, F) + dimV(-1200, 0, -80, 1200, F) + dimV(-500, 0, LP - 780, 500, F) + `<text x="${LP / 2}" y="130" font-size="${F}" text-anchor="middle" fill="#222325">справа гардероб</text>`);
  const pl = b.parts.filter(q => q.layer === 'drawers' ? q.move.id.endsWith('4') : inRoom(q) || q.box[1] < 1000 && q.box[1] + q.box[4] > 900 && q.layer !== 'back'), p = svg(`-330 -1290 ${W + 520} 2290`, elev(pl, fx, x => [-x[2] - x[5], x[5]], x => -x[1]) + `<path d="M-1 1000V-1123H${W + 1}V0h170" fill="none" stroke="#222325" stroke-width="14"/>` + dimH(0, W, -1170, W, F) + dimV(-1120, 0, -110, 1120, F) + dimH(400, W - 400, 130, W - 800, F), 'max-height:560px');
  add('Проект', 'Виды спереди', `<div style="display:grid;grid-template-columns:1fr 1fr;gap:16px">${bk('Двери закрыты', a)}${bk('Внутри, без фасадов', c)}</div>` + bk('Стеновая панель и тумба, вид из комнаты', s));
  add('Проект', 'План', bk('Сечение на высоте 950 мм, ящики закрыты', p) + bk('Габариты', tb(['Узел', 'Ширина', 'Высота', 'Глубина'], [['Гардероб', W, H, 1123], ['Проход между модулями', W - 800, 2100, 1120], ['Стеновая панель', LP, 1200, 18], ['Тумба', 726, 150, 320]])) + '<p>Ящики гардероба выдвигаются в проход, а не в комнату. Ящик тумбы открывается при закрытой левой двери.</p>', { clip: 950 });
}
function schemes() {
  const L = (x, y, t, a) => `<text x="${x}" y="${y}" font-size="6" text-anchor="${a || 'middle'}" fill="#222325">${t}</text>`, R = (x, y, w, h, f) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" stroke="#222325" stroke-width=".5"/>`, O = (x, y, r, k) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${k ? `var(--k-${k})` : '#fff'}" stroke="#222325" stroke-width=".5"/>`;
  const top = svg('255 -52 250 118', R(300, 0, 100, 18, 'var(--F)') + R(403, 0, 90, 18, 'var(--F)') + R(300, -18, 25, 18, 'var(--B)') + `<rect x="408" y="0" width="35" height="13" fill="#7a2fa0"/><path d="M425 0V-14Q400 -26 378 -6V0" fill="none" stroke="#7a2fa0" stroke-width="5"/>` + dimH(403, 425.5, -30, '22,5', 6) + dimH(378.5, 400, -30, '21,5', 6) + L(401.5, 41, 'зазор 3') + L(340, 30, 'глухой фасад') + L(460, 30, 'дверь') + L(296, -6, 'боковина ящиков, вырез 75', 'end').replace('text-anchor="end"', 'text-anchor="start" transform="translate(-36 -18)"') + dimV(0, 18, 290, 18, 6) + L(330, 58, 'сечение сверху, комната внизу'));
  const face = svg('255 -62 250 130', R(300, -50, 100, 100, 'var(--F)') + R(403, -50, 90, 100, 'var(--F)') + O(425.5, 0, 17.5, 'hinge') + O(435, -22.5, 1.8, 'hinge') + O(435, 22.5, 1.8, 'hinge') + O(378.5, -16, 1.8, 'hinge') + O(378.5, 16, 1.8, 'hinge') + dimV(-22.5, 22.5, 455, 45, 6) + dimV(-16, 16, 366, 32, 6) + dimH(403, 435, 38, 32, 6) + dimH(378.5, 400, 38, '21,5', 6) + L(425.5, 2, 'Ø35').replace('#222325', '#fff') + L(340, 62, 'глухой фасад изнутри') + L(455, 62, 'дверь изнутри'));
  const line = (pts, y0, t, k) => `<rect x="0" y="${y0}" width="350" height="46" fill="#d5d3cf" stroke="#222325" stroke-width=".6"/>` + pts.map(([x, dy], i) => O(x, y0 + 23 + dy, 3, k) + `<text x="${x}" y="${y0 + 60}" font-size="9" text-anchor="middle" fill="#222325">${f1(x)}</text>`).join('') + `<text x="0" y="${y0 - 6}" font-size="9" fill="#222325">${t}</text>`;
  const run = svg('-20 -20 420 190', line([...C.RUN.cab.map(x => [x, 0]), [C.RUN.rear, 14.5]], 0, 'На корпусе: 3 отверстия Ø5 x 13 и заднее Ø3 x 12 на 14,5 мм ниже', 'run') + line(C.RUN.box.map(x => [x, 0]), 95, 'На боковине ящика: 3 отверстия Ø3 x 12', 'run'));
  add('Фурнитура', 'Петли и направляющие', bk('Петля Blum CLIP top BLUMOTION 79B9550, планка 173H7130 (3 мм)', `<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px"><div class="plan" style="background:#f4f2ee">${top}</div><div class="plan" style="background:#f4f2ee">${face}</div></div><p style="margin-top:8px">По 5 петель на дверь, высота центров от пола: ${C.HINGE.y.join(', ')} мм. Чашка Ø35 x 13. Размеры из каталога Blum 2022/2023, с. 95 и 146.</p>`) + bk('Направляющая Hettich KA 5632 Silent System 350 мм, арт. 9221467', `<div class="plan" style="background:#f4f2ee">${run}</div><p style="margin-top:8px">Размеры от переднего торца, мм. Зазор 13 мм на сторону. По инструкции Hettich MS 10924. Перед серией проверьте на обрезке.</p>`));
}
/* Бирки: 24 на лист, 70 x 37 мм, в порядке раскроя */
function labels() {
  const { b, sheets } = D, J = C.json(b).parts, q = {}, out = [], g = []; b.variants.forEach(v => v.ids.forEach(i => (q[v.n] = q[v.n] || []).push({ v, i }))); for (const n in q) q[n].k = 0;
  for (const k of MK) sheets[k].forEach((s, i) => { g.push({ t: `${C.MAT[k].short}, лист ${i + 1}`, at: out.length }); s.put.slice().sort((a, c) => a.done - c.done).forEach(p => { const l = q[p.n], x = l[l.k++]; out.push(Object.assign({ k, s: i + 1, of: l.length, no: l.k }, x)); }); });
  const code = {}, one = ({ v, i, k, s, of, no }) => { const w = 58, h = Math.max(14, Math.min(40, w * v.W / v.L)), Q = code[v.key] || (code[v.key] = Link.svg(D.link(v.key), 0, 'M')), E = v.E, ln = (e, a) => e ? `<path d="${a}" stroke="#111" stroke-width="${C.EDGE[e].t >= 2 ? 4.5 : 1.8}"/>` : '', ed = [...new Set(E.filter(Boolean))].map(e => C.EDGE[e].s).join(', ');
    return `<div class="lb"><div class="ln">${v.key}</div><div class="lt"><b>${esc((/^(верх|низ|перед|зад)$/.test(v.tag) ? J[i].name.replace(/верх и низ( \d+)?|перед и зад/, v.tag) : J[i].name).replace(/ \([^)]*\)/, ''))}</b><span class="lz">${f1(v.L)} x ${f1(v.W)}</span></div><div class="lq"><svg viewBox="-4 -4 ${w + 8} 48" width="66" height="48"><rect y="${(40 - h) / 2}" width="${w}" height="${h}" fill="#fff" stroke="#999" stroke-width=".7"/>${ln(E[0], `M0 ${(40 + h) / 2}h${w}`)}${ln(E[1], `M0 ${(40 - h) / 2}h${w}`)}${ln(E[2], `M0 ${(40 - h) / 2}v${h}`)}${ln(E[3], `M${w} ${(40 - h) / 2}v${h}`)}</svg><div class="lf"><span>${esc(C.MAT[k].short)}, лист ${s}</span><span>${ed ? 'кромка ' + esc(ed) : 'без кромки'}</span><span>${v.holes.length ? 'отверстий ' + v.holes.length : 'без сверления'}</span><span>${no} из ${of} шт.</span></div>${Q}</div></div>`; };
  pages = []; for (let i = 0; i < out.length; i += 24) pages.push({ sec: 'Бирки', title: `Бирки ${i + 1}-${Math.min(i + 24, out.length)}`, note: g.filter((y, j) => y.at < i + 24 && (g[j + 1] ? g[j + 1].at : 1e9) > i).map(y => y.t).join('; '), html: out.slice(i, i + 24).map(one).join('') });
  done.l = { pages, html: pages.map(p => `<article class="pg lab">${p.html}</article>`).join('') };
}
function make() {
  pages = []; const { b, sheets, T } = D, S = MK.flatMap(k => sheets[k].map((s, i) => ({ k, i, s }))), n = T.cuts.reduce((a, c) => a + c.cuts, 0); locDefs();
  const im = (u, h) => u ? `<img src="${u}" alt="" style="display:block;width:100%;height:${h}px;object-fit:cover">` : '<p>3D в этом браузере недоступно.</p>';
  add('', 'Обложка', `<img src="${Scene.shot('room', 794, 760, { furn: 1, cam: [3700, 1750, 4900], at: [980, 1230, 500] })}" alt=""><div class="ct"><h2>Гардероб в нишу</h2><p>Альбом чертежей: ${T.pcs} деталей, ${S.length} листов, ${T.drilled} отверстий. Ниша ${b.p.niche} мм.</p></div><div class="bandm"><div style="background:#ecddc8;color:#222325">1301 Ваниль</div><div style="background:#707070;color:#fff">SwissPan Антрацит</div><div style="background-image:url(${TEX.D});color:#fff">K537 Дуб Барокко Ристретто</div></div>`, { cover: 1 });
  add('', 'Содержание', '');
  const all = [...new Set(b.parts.filter(q => q.move && q.move.id !== 'n').map(q => q.move.id))];
  const vD = { cam: [1500, 1900, 4600], at: [826, 1330, 0] }, vB = { cam: [4700, 2500, 7600], at: [700, 1350, 100] }, live = (k, h) => `<div class="live" data-live="${k}">${h}</div>`;
  add('Проект', 'Общий вид', bk('Двери и ящики открыты', live('doors', im(Scene.shot('front', 1396, 900, Object.assign({ open: all }, vD)), 440))) + bk('Разборка на детали', live('boom', im(Scene.shot('front', 1396, 900, Object.assign({ boom: .8 }, vB)), 420))), { live: 1, frames: { doors: [...Array(9)].map((_, i) => Object.assign({ n: 14, open: all.slice(0, Math.round(all.length * i / 8)) }, vD)), boom: [...Array(13)].map((_, i) => Object.assign({ n: 14, boom: .8 * i / 12 }, vB)) } });
  views();
  add('Материалы', 'Плиты и кромка', `<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin-bottom:18px">${T.cuts.map(c => `<div><div class="m-${c.k}" style="height:120px"></div><b>${esc(C.MAT[c.k].name)}</b><br>${C.MAT[c.k].use}</div>`).join('')}</div>` + bk('Листы и резы', tb(['Материал', 'Лист, мм', 'Листов', 'Занято', 'Резов', 'Длина, м', 'Вес, кг'], T.cuts.map(c => [C.MAT[c.k].short, C.MAT[c.k].L + ' x ' + C.MAT[c.k].W, c.sheets, Math.round(c.used * 100) + ' %', c.cuts, nf(c.len), nf(c.kg, 0)]))) + bk('Кромка', tb(['Кромка', 'На детали, м', 'С запасом 10 %, м'], T.edges.map(e => [esc(e.name), nf(e.m), e.buy]))));
  add('Материалы', 'Отверстия', bk('Отверстия по видам', tb(['Вид', 'Ø x глубина, мм', 'Кол-во'], T.holes.map(h => [`<span class="dot" style="background:${col(h.k)}"></span>${h.n}`, `${f1(h.d)} x ${h.t || 'насквозь'}`, h.qty]))));
  const pool = {}; lst = {}; b.variants.forEach(v => v.ids.forEach(i => (pool[v.n] = pool[v.n] || []).push(i)));
  S.forEach(({ k, i, s }) => { const m = C.MAT[k], c = {}, own = s.put.slice().sort((a, z) => a.done - z.done).map(p => pool[p.n].shift()); s.put.forEach(q => c[q.n] = (c[q.n] || 0) + 1); add('Раскрой', `${m.short}, лист ${i + 1}`, bk(`<span>${esc(m.name)}, ${m.L} x ${m.W} мм</span>${mkb(D.key && D.key.cut({ k, i, s }), 'Распилено')}`, svg(`-6 -6 ${m.L + 12} ${m.W + 12}`, Draw.sheet(s, k, { order: true })) + seal(D.key && D.key.cut({ k, i, s }), 'Распилено')) + `<p>Занято ${Math.round(s.used * 100)} %, резов ${s.cuts.length}, пропил 4 мм, обрезка края 10 мм. Цифра в круге: номер реза, резы 1-4 обрезают край. Размеры пильные.</p>` + tbn(['№', 'Деталь', 'Пильный, мм', 'Готовый, мм', 'Шт.'], Object.keys(c).map(n => { const r = b.rows[n - 1]; return [n, esc(r.name), `${f1(r.cL)} x ${f1(r.cW)}`, `${f1(r.L)} x ${f1(r.W)}`, c[n]]; })), { put: s.put.map(q => q.done), cuts: s.cuts.length, ids: own }); Object.keys(c).forEach(n => (lst[n] = lst[n] || []).push(pages.length)); });
  const part = {}; measure(b.variants.map(partBlock)).forEach((h, i, a) => add('Детали', `Детали и отверстия, ${i + 1} из ${a.length}`, h, (l => { l.forEach(v => { part[v.n] = part[v.n] || pages.length + 1; }); return { ids: l.flatMap(v => v.ids) }; })([...h.matchAll(/data-v="(\d+)"/g)].map(x => b.variants[x[1]]))));
  schemes();
  add('Фурнитура', 'Фурнитура и крепеж', tb(['Позиция', 'Нужно', 'Зачем'], D.HARD.map(h => h.map(esc))));
  const N = Film.STEPS.length, last = Film.STEPS[N - 1];
  for (let i = 0; i < N - 1; i += 6) add('Сборка', `Сборка, шаги ${i + 1}-${Math.min(i + 6, N - 1)}`, `<div class="steps">${Film.STEPS.slice(i, Math.min(i + 6, N - 1)).map((s, j) => `<div><img src="${Film.shot(i + j, 680, 408)}" alt="" style="aspect-ratio:5/3"><b>${i + j + 1}. ${esc(s.t)}</b>${esc(s.s)}${mkb(D.key && D.key.step(i + j), 'Собрано')}${seal(D.key && D.key.step(i + j), 'Собрано')}</div>`).join('')}</div>`, { steps: [i, Math.min(i + 6, N - 1) - 1] });
  add('Сборка', `Сборка, шаг ${N}`, bk(`<span>${N}. ${esc(last.t)}</span>${mkb(D.key && D.key.step(N - 1), 'Собрано')}`, im(Film.shot(N - 1, 1396, 1100), 550) + seal(D.key && D.key.step(N - 1), 'Собрано')) + `<p style="font-size:15px">${esc(last.s)}</p>`, { steps: [N - 1, N - 1] });
  const li = a => `<ul>${a.map(x => `<li><b>${esc(x[0])}</b> ${esc(x[1])}</li>`).join('')}</ul>`; add('Проверка', 'Проверить до распила', bk('Проверить до распила', li(D.ASK)) + bk('Принятые решения', li(D.DEC)));
  const toc = []; pages.forEach((p, i) => { if (p.sec && (p.sec !== 'Детали' || pages[i - 1].sec !== 'Детали')) toc.push({ t: p.sec === 'Детали' ? 'Детали и отверстия' : p.title, sec: p.sec, n: i + 1 }); });
  pages[1].html = `<div class="cont">${toc.map(x => `<div data-go="${x.n}"><span>${esc(x.sec === 'Раскрой' ? 'Раскрой: ' + x.t : x.t)}</span>${x.n}</div>`).join('')}</div>`;
  done.a = { pages, part, html: pages.map((p, i) => p.cover ? `<article class="pg cover">${p.html}</article>` : `<article class="pg${i % 2 ? '' : ' odd'}"><div class="ph">${p.sec && !p.title.startsWith(p.sec) ? p.sec + ': ' : ''}${esc(p.title)}</div>${p.sec ? `<div class="tab">${p.sec}</div>` : ''}${p.html}<div class="pf"><span>${i + 1}</span><span>Гардероб в нишу ${b.p.niche} мм</span></div></article>`).join('') };
}
const use = () => { ({ pages } = done[doc]); if ($('pages').dataset.d !== doc || !$('pages').firstChild) $('pages').innerHTML = done[doc].html; $('pages').dataset.d = doc; };

/* ---------- книга: развороты, перелистывание, закладки ---------- */
const st = $('book'), cl = (x, a, z) => Math.max(a, Math.min(z, x)), calm = matchMedia('(prefers-reduced-motion:reduce)'), ez = x => x < .5 ? 4 * x * x * x : 1 - (2 - 2 * x) ** 3 / 2;
const CLR = { Проект: '#8a6a4f', Материалы: '#66686b', Раскрой: '#b8142a', Детали: '#1f5fa8', Фурнитура: '#7a2fa0', Сборка: '#0d6f5f', Проверка: '#9a5600', Бирки: '#66686b' };
let s = 0, zoom = false, G = null, fl = null, peek = null, seen = { a: new Set(), l: new Set() }, slots = new Map(), leaves = new Map(), idle = 0, auto = 0, born = false, run = [];
const small = () => innerWidth <= 760, single = () => doc === 'l' || st.clientWidth < 900;
const right = i => G.one ? i + 1 : 2 * i + 1, left = i => G.one ? 0 : 2 * i, last = () => G.one ? pages.length - 1 : Math.floor(pages.length / 2), real = n => n > 0 && n <= pages.length;
const at = n => G.one ? n - 1 : Math.floor(n / 2), here = () => [left(s), right(s)].filter(real);
const shift = i => G.one ? 0 : i === 0 ? -G.pw / 2 : real(right(i)) ? 0 : G.pw / 2;

function paper(n) { // копия страницы, содержимое видно сразу
  const e = $('pages').children[n - 1].cloneNode(true); e.dataset.n = n; e.querySelectorAll('img').forEach(i => i.decoding = 'sync'); return e;
}
function slot(n) { let e = slots.get(n); if (!e) { e = paper(n); e.style.transform = `scale(${G.k})`; slots.set(n, e); } return e; }
function put(side, n) { const q = G.el.querySelector('.sl.' + side); q.hidden = !real(n); const e = real(n) ? slot(n) : null; if (e ? q.firstChild !== e : q.firstChild) q.replaceChildren(...(e ? [e] : [])); }

let gn = 0;
/* Лист: вертикальные полосы, у каждой лицо и оборот. 0 означает страницу-заготовку без содержимого. */
function leaf(a, b) {
  const key = a + '-' + b; let L = leaves.get(key); if (L) return L;
  const hard = !G.one && (a === 1 || b === pages.length && !real(b + 1)), n = hard ? 1 : small() ? 7 : 12, w = G.pw / n, el = document.createElement('div'); el.className = 'leaf' + (hard ? ' hard' : ''); el.style.cssText = `left:${G.one ? 0 : G.pw}px;width:${G.pw}px;height:${G.ph}px`;
  const src = [a, b].map(x => { if (real(x)) return paper(x); const g = document.createElement('div'); g.className = 'pg ghost g' + (gn = (gn + 1) % 3); return g; }), S = [];
  for (let i = 0; i < n; i++) {
    const t = document.createElement('div'), sh = []; t.className = 'st'; const W = w + (i < n - 1 ? 1 : 0); t.style.width = W + 'px';
    src.forEach((p, f) => { const q = document.createElement('div'), c = i < n - 1 ? p.cloneNode(true) : p; q.className = 'f' + (f ? ' b' : ''); c.style.transform = `translateX(${-(f ? G.pw - i * w - W : i * w)}px) scale(${G.k})`; q.append(c); t.append(q); for (const d of [0, 1]) { const x = document.createElement('i'); x.className = 'sh' + (f ? ' b' : '') + (d !== f ? ' r' : ''); t.append(x); sh.push(x); } });
    el.append(t); S.push({ t, sh });
  }
  L = { key, a, b, n, w, el, S, hard, p: -1 }; leaves.set(key, L); el.style.zIndex = -1; G.el.querySelector('.leafs').append(el); bend(L, 0); return L;
}
const dark = (a, back) => { const r = a * Math.PI / 180, v = (.94 * Math.cos(r) + .35 * Math.sin(r)) * (back ? -1 : 1); return cl((1 - v / .94) * .5, 0, .55); };
function bend(L, p) { // угол каждой полосы: свободный край опережает корешок в начале и отстает в конце
  if (L.p === p) return; L.p = p; const A = 180 * p, lead = 66 * Math.sin(2 * Math.PI * p), bow = 22 * Math.sin(Math.PI * p), an = [];
  for (let i = 0; i < L.n; i++) { const t = (i + .5) / L.n; an.push(L.hard ? A : cl(A + lead * (t - .5) + bow * (t * t - .33), 0, 180)); }
  let x = 0, z = 0;
  L.S.forEach((q, i) => { const a = an[i], r = a * Math.PI / 180, a0 = i ? (a + an[i - 1]) / 2 : a, a1 = i < L.n - 1 ? (a + an[i + 1]) / 2 : a; q.t.style.transform = `translate3d(${x.toFixed(2)}px,0,${z.toFixed(2)}px) rotateY(${(-a).toFixed(2)}deg)`;
    if (a < 100) { q.sh[0].style.opacity = dark(a0, 0); q.sh[1].style.opacity = dark(a1, 0); } if (a > 80) { q.sh[2].style.opacity = dark(a0, 1); q.sh[3].style.opacity = dark(a1, 1); } x += L.w * Math.cos(r); z += L.w * Math.sin(r); });
}

function layout() { // размер страницы под свободное место
  const one = single(), W = st.clientWidth - (small() ? 24 : 250), H = small() ? 1e9 : st.clientHeight - 146; if (W < 50) return false;
  const n = small() ? 7 : 12, fit = Math.min(W / (794 * (one ? 1 : 2)), H / 1123), z = zoom ? Math.max(1.15, fit * 1.7) : fit, pw = Math.max(n * 8, Math.floor(794 * z / n) * n), k = pw / 794, ph = Math.round(1123 * k);
  drop(); slots.clear(); leaves.clear(); clearTimeout(idle); const el = document.createElement('div'); el.className = 'tome' + (one ? ' one' : ''); el.style.cssText = `width:${pw * (one ? 1 : 2)}px;height:${ph}px`;
  el.innerHTML = '<div class="bd l"></div><div class="bd r"></div><div class="ed l"></div><div class="ed r"></div><div class="mk"></div><div class="leafs"></div><div class="sl l"></div><div class="sl r"></div><div class="cs l"></div><div class="cs r"></div><button class="rb" hidden></button>';
  G = { one, k, pw, ph, el, for: done[doc] }; st.replaceChildren(el); st.classList.toggle('zoom', zoom); if (popped) { el.classList.add('up'); Popup.attach(st); } hot = 0; return true;
}
function place() { // неподвижные части для текущего разворота
  put('l', left(s)); put('r', right(s)); const S = last() || 1, q = x => G.el.querySelector(x), L = real(left(s)), R = real(right(s)), th = small() ? 4 : 11; stance(shift(s), 0); if (popped) Popup.ctx(scene3(s)); G.el.classList.toggle('shut', !L); G.el.classList.toggle('shutl', !R);
  q('.bd.l').hidden = q('.ed.l').hidden = !L; q('.bd.r').hidden = q('.ed.r').hidden = !R; q('.ed.l').style.width = 2 + th * s / S + 'px'; q('.ed.r').style.width = 2 + th * (1 - s / S) + 'px';
  const P = here(); $('aNum').value = P.join(' - '); $('aAll').textContent = '/ ' + pages.length; $('aPrev').disabled = s === 0; $('aNext').disabled = s >= last(); $('aBar').max = last(); $('aBar').value = s; $('aBar').style.setProperty('--p', 100 * s / S + '%');
  $('aBar').setAttribute('aria-valuetext', 'Страница ' + P.join(' и ')); $('aSay').textContent = `Страница ${P.join(' и ')}: ${pages[P[P.length - 1] - 1].title}`; marks(); ribbon(); lensFill();
}
function marks() { // закладки: пройденные разделы слева, следующие справа
  const m = G.el.querySelector('.mk'), sec = []; if (doc === 'l' || small()) { m.replaceChildren(); return; } pages.forEach((p, i) => { if (p.sec && !sec.some(x => x.t === p.sec)) sec.push({ t: p.sec, n: i + 1 }); }); const now = pages[here().slice(-1)[0] - 1].sec;
  const h = sec.map((x, i) => `<button data-go="${x.n}" class="${at(x.n) <= s ? 'l' : 'r'}${x.t === now ? ' on' : ''}" style="--c:${CLR[x.t]};top:${3 + i * 13.4}%" title="${x.t}, страница ${x.n}"><span>${x.t}</span></button>`).join(''); if (m.dataset.h !== h) { m.innerHTML = h; m.classList.toggle('new', !m.dataset.h); m.dataset.h = h; }
}
function drop() { if (!fl) return; cancelAnimationFrame(fl.raf); fl = null; }
function lower() { leaves.forEach(L => { L.el.style.zIndex = -1; L.el.style.opacity = ''; bend(L, G.one || L.a === right(s) ? 0 : 1); }); [...G.el.querySelectorAll('.cs')].forEach(c => c.style.opacity = 0); }
function render() { if (!layout()) return; s = cl(s, 0, last()); place(); if (!born) rise(); else alive(); ahead(); }
function ahead() { // соседние листы готовятся заранее, пока книга лежит спокойно
  clearTimeout(idle); if (zoom || calm.matches) return; const jobs = []; const R = i => () => { if (!leaves.has(right(i) + '-' + left(i + 1))) bend(leaf(right(i), left(i + 1)), i < s && !G.one ? 1 : 0); };
  if (s < last()) jobs.push(() => slotIf(right(s + 1)), R(s), () => slotIf(left(s + 1))); if (s > 0) jobs.push(() => slotIf(left(s - 1)), R(s - 1), () => slotIf(right(s - 1)));
  const next = () => { if (fl || !jobs.length) return; jobs.shift()(); idle = setTimeout(next, 60); }; idle = setTimeout(next, 260);
  const keep = new Set([s - 1, s, s + 1].filter(i => i >= 0 && i <= last()).flatMap(i => [left(i), right(i)])); slots.forEach((e, n) => { if (!keep.has(n)) slots.delete(n); });
  leaves.forEach((L, k) => { if (L.key !== right(s) + '-' + left(s + 1) && !(s > 0 && L.key === right(s - 1) + '-' + left(s))) { L.el.remove(); leaves.delete(k); } });
}
const slotIf = n => { if (real(n)) slot(n); };

/* Перелистывание: d шагов вперед или назад, при переходе через несколько страниц летит пачка до 4 листов */
function begin(t, hold) {
  halt(); note(''); light(0); side = null; clearTimeout(idle); const f = t > s, K = hold ? 1 : Math.min(4, Math.abs(t - s)), list = [];
  for (let j = 0; j < K; j++) { const a = f ? (j ? 0 : right(s)) : j === K - 1 ? right(t) : 0, b = f ? (j === K - 1 ? left(t) : 0) : j ? 0 : left(s); let L = leaf(a, b); if (list.includes(L)) { leaves.delete(L.key); L = leaf(a, b); } list.push(L); bend(L, f ? 0 : 1); L.el.style.zIndex = 20 + K - j; }
  if (f) put('r', right(t)); else put('l', left(t)); if (!real(f ? right(t) : left(t))) for (const x of ['.bd.', '.ed.']) G.el.querySelector(x + (f ? 'r' : 'l')).hidden = true; G.el.classList.add('go');
  fl = { t, f, K, list, from: shift(s), to: shift(t), q: 0, hold }; return fl;
}
function pose(F, ps) { // ps: доля пути каждого листа, 0..1
  let m = 0; F.list.forEach((L, j) => { const p = F.f ? ps[j] : 1 - ps[j]; m += ps[j] / F.K; bend(L, p); if (G.one) L.el.style.opacity = p > .62 ? cl((1 - p) / .38, 0, 1).toFixed(3) : ''; L.el.style.zIndex = ps[j] < .5 ? 20 + F.K - j : 40 + j; });
  F.q = m; const h = Math.sin(Math.PI * m), P = F.f ? m : 1 - m; if (popped) { const k = m > .5; if (side !== k) { side = k; Popup.ctx(scene3(k ? F.t : s)); } } stance(F.from + (F.to - F.from) * m, h, F.hold && m < .08 ? 0 : h);
  G.el.querySelector('.cs.r').style.opacity = (h * cl(1.5 - P * 1.5, 0, 1) * .8).toFixed(3); G.el.querySelector('.cs.l').style.opacity = G.one || !real(left(F.f ? s : F.t)) ? 0 : (h * cl(P * 1.5 - .5, 0, 1) * .9).toFixed(3);
}
function end(F, ok) { fl = null; if (ok) s = F.t; G.el.classList.remove('go'); F.list.forEach(L => { if (!L.a || !L.b && !G.one) { L.el.remove(); leaves.delete(L.key); } }); place(); lower(); ahead(); if (ok) { alive(); ribbon(true); spot1(); } }
function finish() { if (fl) { cancelAnimationFrame(fl.raf); const F = fl; end(F, !F.back); } }
function fly(F, back) { // от текущего положения до конца или обратно
  F.hold = false; F.back = back; const q0 = F.q, one = F.K === 1, D1 = one ? Math.max(260, 660 * (back ? q0 : 1 - q0)) : 460, gap = one ? 0 : 70, tot = D1 + gap * (F.K - 1); let t0 = 0, warm = 0; if (!back) rustle(F.K);
  const tick = now => { if (fl !== F) return; if (warm < 2 && !q0) { warm++; F.raf = requestAnimationFrame(tick); return; } t0 = t0 || now; const u = now - t0;
    pose(F, F.list.map((L, j) => { const x = cl((u - gap * j) / D1, 0, 1), e = q0 ? 1 - (1 - x) ** 3 : ez(x); return back ? q0 * (1 - e) : q0 + (1 - q0) * e; })); if (u < tot) F.raf = requestAnimationFrame(tick); else end(F, !back); };
  F.raf = requestAnimationFrame(tick);
}
function go(t, still) { if (!G) return; if (!wall.hidden) shutWall(); unpeek(); finish(); t = cl(t, 0, last()); if (t === s) return; if (zoom || still || calm.matches || document.hidden) { halt(); s = t; place(); lower(); if (zoom) st.scrollTo(0, 0); alive(); ahead(); return; } fly(begin(t)); }
const to = n => { n = cl(n, 1, Math.max(1, pages.length)); if (dirty[doc] || !G || $('p-album').hidden) { want = n; return; } go(at(n)); }, turn = d => { if (!G) return; unpeek(); finish(); go(s + d); };
st.addEventListener('click', e => { const b = e.target.closest('.mk [data-go]'); if (b) { stop(); to(+b.dataset.go); return; } const k = e.target.closest('.mkb'); if (k) { if (!pencil) stamp(k.dataset.k); return; } if (e.target.closest('.rb')) { stop(); if (at(rib) !== s) to(rib); } });

/* Край листа приподнимается под указателем */
function lift(f) { if (peek && peek.f === f) return; unpeek(); if (fl || zoom || popped || pencil || lensOn || calm.matches || (f ? s >= last() : s <= 0)) return; const key = f ? right(s) + '-' + left(s + 1) : right(s - 1) + '-' + left(s); if (!leaves.has(key)) return;
  const F = begin(f ? s + 1 : s - 1, true); peek = F; const t0 = performance.now(), tick = now => { if (peek !== F || fl !== F) return; const x = cl((now - t0) / 260, 0, 1); pose(F, [.055 * (1 - (1 - x) ** 3)]); if (x < 1) F.raf = requestAnimationFrame(tick); }; F.raf = requestAnimationFrame(tick); }
function unpeek() { if (!peek) return; const F = peek; peek = null; if (fl === F) { cancelAnimationFrame(F.raf); end(F, false); } }
let dr = null;
const spot = e => { const r = G.el.getBoundingClientRect(), x = e.clientX - r.left; return { x: G.one ? x : x - G.pw, r, in: x > -30 && x < r.width + 30 && e.clientY > r.top - 10 && e.clientY < r.bottom + 10 }; };
st.addEventListener('pointerdown', e => { if (!G || e.button || e.target.closest('button')) return; stop(); if (pencil) return inkDown(e); const p = spot(e); dr = { id: e.pointerId, x: e.clientX, y: e.clientY, sx: st.scrollLeft, sy: st.scrollTop, p, go: e.target.closest('[data-go]'), no: e.target.closest('[data-n]:not(.pg)'), spin: popped, live: e.target.closest('.live'), t: e.timeStamp, v: 0, lx: e.clientX }; });
addEventListener('pointermove', e => { if (!G || $('p-album').hidden) return; if (draws) return inkMove(e); if (lensOn) lensMove(e);
  if (!dr) { if (e.pointerType !== 'mouse' || fl && fl !== peek || !st.contains(e.target) || e.target.closest('button,[data-go]')) { if (peek) unpeek(); return; } const p = spot(e), x = p.x / G.pw; if (p.in && x > (G.one ? .86 : .84)) lift(true); else if (p.in && !G.one && x < -.84) lift(false); else unpeek(); return; }
  if (e.pointerId !== dr.id) return; const dx = e.clientX - dr.x, dy = e.clientY - dr.y; if (dr.spin) { if (!dr.moved && Math.abs(dx) + Math.abs(dy) < 5) return; if (!dr.moved) { dr.moved = true; try { st.setPointerCapture(e.pointerId); } catch (x) {} } Popup.turn((e.clientX - dr.lx) * .009); tilt = cl(tilt - (e.clientY - (dr.ly || dr.y)) * .004, .55, 1.28); dr.lx = e.clientX; dr.ly = e.clientY; if (!fl) stance(shift(s), 0); return; } dr.v = .7 * dr.v + .3 * (e.clientX - dr.lx) / Math.max(1, e.timeStamp - dr.t); dr.t = e.timeStamp; dr.lx = e.clientX;
  if (zoom) { if (e.pointerType === 'mouse') { st.scrollLeft = dr.sx - dx; st.scrollTop = dr.sy - dy; } if (Math.abs(dx) + Math.abs(dy) > 6) dr.moved = true; return; }
  if (!dr.F) { if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(dy)) return; dr.moved = true; const f = dx < 0; if (calm.matches || (f ? s >= last() : s <= 0)) return; unpeek(); finish(); if (f ? s >= last() : s <= 0) return; dr.F = begin(f ? s + 1 : s - 1, true); dr.f = f; try { st.setPointerCapture(e.pointerId); } catch (x) {} }
  if (fl === dr.F) pose(dr.F, [cl((dr.f ? -dx : dx) / (G.pw * (G.one ? 1 : 1.55)), 0, 1)]); });
const up = e => { if (draws) return inkUp(e); if (!dr || e.pointerId !== dr.id) return; const d = dr; dr = null; if (d.F) { if (fl === d.F) { const v = d.f ? -d.v : d.v; fly(d.F, e.type === 'pointercancel' ? true : !(d.F.q > .33 && v > -.3 || v > .45)); } return; }
  if (d.moved || e.type === 'pointercancel' || !st.contains(e.target)) return; if (d.spin) { const b = st.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top; if (Popup.over(x, y)) { const q = Popup.hit(x, y); if (q && q.n) jump(partAt(q.n), q.n); return; } } if (d.go) return jump(+d.go.dataset.go, 0, d.go); if (d.no) return jump(partAt(+d.no.dataset.n), +d.no.dataset.n, d.no); if (d.live) return movie(d.live, true); if (zoom || !d.p.in) return; const x = d.p.x / G.pw; turn(G.one ? (x < .35 ? -1 : 1) : s === 0 ? 1 : s === last() && !real(right(s)) ? -1 : x < 0 ? -1 : 1); };
addEventListener('pointerup', up); addEventListener('pointercancel', up);
st.addEventListener('pointerleave', () => { if (!dr) unpeek(); note(''); light(0); glass.hidden = true; }); st.addEventListener('pointermove', hover); st.addEventListener('dragstart', e => e.preventDefault());
let wh = 0, wt = 0; st.addEventListener('wheel', e => { if (zoom || small() || e.ctrlKey || !G) return; e.preventDefault(); if (e.timeStamp - wt > 250) wh = 0; wt = e.timeStamp; wh += e.deltaY || e.deltaX; if (Math.abs(wh) > 50 && (!fl || fl === peek)) { stop(); turn(wh > 0 ? 1 : -1); wh = 0; } }, { passive: false });

/* ---------- быстрые акценты: текст и чертежи уже видны, движение идет поверх, до 0,8 с ---------- */
function glint(e, n) {
  const P = pages[n - 1], all = (q, r) => [...(r || e).querySelectorAll(q)], A = (el, k, delay, duration, easing) => { const a = el.animate(k, { delay, duration, easing: easing || 'cubic-bezier(.2,.7,.2,1)' }); run.push(a); return a; };
  const box = x => { x.style.transformBox = 'fill-box'; x.style.transformOrigin = 'center'; }, warm = l => l.forEach((x, i) => A(x, [{ backgroundColor: '#ffb765' }, { backgroundColor: '#ffb76500' }], Math.min(i * 16, 400), 340, 'ease-out')), pop = (l, span) => l.forEach((x, i) => { box(x); A(x, [{ transform: 'scale(1)' }, { transform: 'scale(1.9)', offset: .35 }, { transform: 'scale(1)' }], i * Math.min(30, span / l.length), 300); });
  const near = (l, d) => l.forEach((x, i) => A(x, [{ transform: 'translateX(-9px)' }, { transform: 'none' }], Math.min(i * (d || 14), 300), 260)), light = l => l.forEach((x, i) => A(x, [{ filter: 'brightness(1.3)' }, { filter: 'brightness(1)' }], i * 60, 420, 'ease-out'));
  if (P.cover) { A(e.querySelector('img'), [{ transform: 'scale(1.06)' }, { transform: 'none' }], 0, 1500); return; }
  if (P.put) { const C = [...e.querySelector('.bk>svg').children].filter(x => /^(path|circle)$/.test(x.tagName)), T = 560 / P.cuts; for (let i = 0; i < C.length; i += 2) { A(C[i], [{ stroke: '#ffb020', strokeWidth: '26px' }, { stroke: '#ff7a1a', strokeWidth: '5px' }], i / 2 * T, 260, 'ease-out'); box(C[i + 1]); A(C[i + 1], [{ transform: 'scale(1.8)' }, { transform: 'none' }], i / 2 * T, 260); } warm(all('tbody tr')); return; }
  if (P.sec === 'Детали') { all('.bk').forEach((b, i) => { all('.loc path', b).forEach(x => A(x, [{ transform: 'translate(0,-300px)' }, { transform: 'none' }], i * 70, 380)); pop(all('[data-h]', b), 420); }); return; }
  if (P.live) { light(all('.live>img')); all('.live').forEach(x => movie(x)); return; }
  all('.bk svg').forEach((v, i) => all('rect', v).forEach((x, j) => A(x, [{ transform: 'translate(0,-34px)' }, { transform: 'none' }], i * 60 + Math.min(j * 7, 260), 300))); light(all('.steps img,.bk>img')); near(all('.cont div,li')); warm(all('tbody tr')); near(all('.lb'), 9); near(all('[class^=m-]'), 40);
}

/* ---------- объемная модель над книгой ---------- */
let tl = 0, tilt = .98, popped = false, popRaf = 0, side = null;
function stance(x, h, fold) { // положение книги: x сдвиг, h высота листа при повороте 0..1, fold доля складывания модели
  const y = tl * G.ph * (G.one ? .1 : .19), e = G.el; e.style.transform = !tl && !h ? `translateX(${x}px)` : `translate(${x.toFixed(2)}px,${y.toFixed(1)}px) perspective(2600px) rotateX(${(tl * tilt * 57.2958 + h * 5 * (1 - tl)).toFixed(2)}deg) scale(${(1 - h * .025 * (1 - tl)).toFixed(4)})`;
  if (!tl || !Popup.live) return; G.at = G.at || { x: e.offsetLeft + e.offsetWidth / 2, y: e.offsetTop + e.offsetHeight / 2 }; const L = real(left(s)), R = real(right(s)), two = G.one || L && R;
  Popup.pose({ w: st.clientWidth, h: st.clientHeight, cx: G.at.x + x, cy: G.at.y + y, s: Math.min(G.ph * .6 / D.b.p.H, G.pw * (G.one ? .56 : .66) / D.b.W), th: tl * tilt, rise: tl * (1 - (fold || 0)), fade: cl(tl * 3, 0, 1), fw: G.pw * (G.one || !two ? 1 : 2), fh: G.ph, fx: two ? 0 : L ? -G.pw / 2 : G.pw / 2 });
}
function scene3(i) { // что показывает модель на развороте i
  const P = [left(i), right(i)].filter(real).map(n => pages[n - 1]), ids = P.filter(p => p.ids).flatMap(p => p.ids), sp = P.filter(p => p.steps); if (ids.length) return { ids: new Set(ids) };
  if (sp.length) return { from: Math.min(...sp.map(p => p.steps[0])), step: Math.max(...sp.map(p => p.steps[1])) }; if (P.some(p => p.clip)) return { clip: P.find(p => p.clip).clip }; return { open: P.some(p => p.live || p.sec === 'Фурнитура') };
}
function pop(on) {
  if (on === popped || !G || doc !== 'a') return; finish(); unpeek(); if (on) { shutWall(); pen(false); lens(false); if (zoom) $('aZoom').click(); if (!Popup.open(st, D.b)) { say('3D в этом браузере недоступно'); return; } tilt = .98; Popup.ctx(scene3(s)); G.el.classList.add('up'); }
  popped = on; press($('tPop'), on); st.classList.toggle('popped', on); cancelAnimationFrame(popRaf); const a = tl, t0 = performance.now(), T = calm.matches ? 1 : on ? 1150 : 480;
  const step = now => { const u = cl((now - t0) / T, 0, 1); tl = on ? a + (1 - a) * (1 - (1 - u) ** 3) : a * (1 - ez(u)); if (!fl) stance(shift(s), 0); if (u < 1) popRaf = requestAnimationFrame(step); else if (!on) { tl = 0; Popup.close(); if (G) { G.el.classList.remove('up'); if (!fl) stance(shift(s), 0); } } }; popRaf = requestAnimationFrame(step);
}
function flat() { cancelAnimationFrame(popRaf); popped = false; tl = 0; if (window.Popup) Popup.close(); press($('tPop'), false); st.classList.remove('popped'); }

/* ---------- ссылки между страницами ---------- */
let hot = 0, spotN = 0, back = 0, backN = 0; const tip = $('aTip');
const partAt = n => done.a && done.a.part ? done.a.part[n] : 0;
function light(n) { if (hot === n) return; hot = n; if (!G) return; G.el.querySelectorAll('.lit').forEach(e => e.classList.remove('lit')); if (n) G.el.querySelectorAll(`.sl [data-n="${n}"]:not(.pg)`).forEach(e => e.classList.add('lit')); if (window.Popup) Popup.mark(popped ? n : 0); }
function note(html, e) { if (!html) { tip.hidden = true; return; } if (tip.dataset.h !== html) { tip.innerHTML = html; tip.dataset.h = html; } tip.hidden = false; const r = $('p-album').getBoundingClientRect(), w = tip.offsetWidth, h = tip.offsetHeight; tip.style.left = cl(e.clientX - r.left + 18, 8, r.width - w - 8) + 'px'; tip.style.top = cl(e.clientY - r.top - h - 14, 8, r.height - h - 8) + 'px'; }
function hover(e) { // подсказка под указателем: деталь, отверстие или деталь объемной модели
  if (e.pointerType !== 'mouse' || dr || fl || pencil || lensOn || !G) { if (!fl || fl !== peek) { note(''); light(0); } return; } const r = st.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; let n = 0;
  if (popped && Popup.over(x, y)) { const q = Popup.hit(x, y); n = q ? q.n : 0; st.classList.add('grab'); } else { st.classList.remove('grab'); const h = e.target.closest && e.target.closest('[data-h]'); if (h) { const v = D.b.variants[h.closest('[data-v]').dataset.v], q = v.holes[h.dataset.h], p = D.xy(v, q), K = C.KIND[q.kind]; light(0); note(`<b><span class="dot" style="background:${col(q.kind)}"></span>${K.n}</b>Ø${f1(q.d)} x ${q.thru ? 'насквозь' : f1(q.t)}, ${esc(D.where(v, q))}<br>X ${f1(p[0])}, Y ${f1(p[1])}`, e); return; } const t = e.target.closest && e.target.closest('[data-n]:not(.pg)'); if (t) n = +t.dataset.n; }
  light(n); if (!n) return note(''); const w = D.b.rows[n - 1], p = partAt(n); note(`<b>№${n} ${esc(w.name)}</b>${f1(w.L)} x ${f1(w.W)} мм, ${w.qty} шт.<br>${esc(C.MAT[w.mat].short)}${p ? `<br><i>Нажать: отверстия, стр. ${p}</i>` : ''}`, e);
}
function jump(p, n, src) { if (!p) return; note(''); light(0); const f = src && src.closest('.pg'), was = f ? +f.dataset.n : here().slice(-1)[0]; spotN = n || 0; if (at(p) === s) { spot1(); return; } back = was; backN = 0; to(p); if (!fl) spot1(); }
function spot1() { // найденная деталь подсвечивается, внизу появляется кнопка возврата
  const b = $('aBack'); if (++backN > 3) back = 0; if (back && at(back) !== s) { b.textContent = 'Вернуться на стр. ' + back; b.hidden = false; } else { b.hidden = true; if (back && at(back) === s) back = 0; } if (!spotN) return; const n = spotN; spotN = 0; G.el.querySelectorAll(`.sl .pb[data-no="${n}"]`).forEach(e => e.animate([{ boxShadow: '0 0 0 0 #ff7a1a00' }, { boxShadow: '0 0 0 9px #ff7a1a', offset: .2 }, { boxShadow: '0 0 0 9px #ff7a1a', offset: .65 }, { boxShadow: '0 0 0 9px #ff7a1a00' }], calm.matches ? 2500 : 1500));
}
$('aBack').onclick = () => { stop(); const p = back; back = 0; $('aBack').hidden = true; to(p); };

/* ---------- штампы: те же отметки, что на вкладках "Раскрой", "Отверстия" и "Анимация" ---------- */
function every(fn) { fn($('pages')); if (G) fn(G.el); slots.forEach(fn); if (wallFor) fn(grid); }
function stamps() { every(r => r.querySelectorAll('[data-k]').forEach(e => { const on = Store.has(e.dataset.k); if (e.classList.contains('done') === on) return; e.classList.toggle('done', on); if (e.tagName === 'BUTTON') e.setAttribute('aria-pressed', on); })); lensFill(); }
function stamp(k) { const on = !Store.has(k); Store.set(k, on); stamps(); if (!on || calm.matches) return; thud(); G.el.querySelectorAll('.sl .seal').forEach(e => { if (e.dataset.k !== k) return; e.animate([{ opacity: 0, transform: 'rotate(-30deg) scale(2.7)' }, { opacity: 1, transform: 'rotate(-11deg) scale(.93)', offset: .55 }, { opacity: 1, transform: 'rotate(-11deg) scale(1)' }], { duration: 360, easing: 'cubic-bezier(.5,0,.6,1)' }); });
  setTimeout(() => { if (G && !fl) G.el.animate([{ translate: '0 0' }, { translate: '0 5px' }, { translate: '0 -2px' }, { translate: '0 0' }], 220); }, 190); }
Store.on(why => { if (why === 'mode') return; stamps(); inks(); });
function thud() { if (!snd) return; try { ac = ac || new (window.AudioContext || webkitAudioContext)(); const t = ac.currentTime + .18, o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(48, t + .13); g.gain.setValueAtTime(.4, t); g.gain.exponentialRampToValueAtTime(.001, t + .2); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + .22); } catch (e) {} }

/* ---------- лупа ---------- */
let lensOn = false; const LZ = 2.3, LR = 140, glass = $('aLens');
function lensFill() { if (!lensOn || !G) return; const w = glass.firstChild; w.replaceChildren(); [['l', left(s)], ['r', right(s)]].forEach(([q, n]) => { if (!real(n)) return; const c = slot(n).cloneNode(true); c.style.cssText = `position:absolute;top:0;left:${q === 'r' && !G.one ? G.pw * LZ : 0}px;transform:scale(${G.k * LZ})`; w.append(c); }); }
function lensMove(e) { const r = G.el.getBoundingClientRect(), a = $('p-album').getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, inn = x > -20 && y > -20 && x < r.width + 20 && y < r.height + 20 && !fl; glass.hidden = !inn; if (!inn) return; glass.style.transform = `translate(${e.clientX - a.left - LR}px,${e.clientY - a.top - LR}px)`; glass.firstChild.style.transform = `translate(${LR - x * LZ}px,${LR - y * LZ}px)`; }
function lens(on) { if (on === lensOn) return; lensOn = on; press($('tLens'), on); st.classList.toggle('lens', on); if (on) { if (popped) pop(false); pen(false); unpeek(); if (zoom) $('aZoom').click(); lensFill(); } else glass.hidden = true; }

/* ---------- пометки карандашом: ломаные в координатах страницы 794 x 1123 ---------- */
const INK = { r: ['#c4142b', 3, 1], b: ['#1f5fa8', 3, 1], y: ['#ffc400', 20, .42] }; let pencil = '', draws = null, trail = [];
const inkKey = n => { let h = 7; for (const c of [doc, pages[n - 1].title, D.b.p.niche, D.b.p.H, D.b.p.P].join('|')) h = (h * 31 + c.charCodeAt(0)) >>> 0; return 'ink-' + h.toString(36); }, inkOf = n => { const v = Store.get(inkKey(n)); return typeof v === 'string' && /^[rby][\d ]+(\|[rby][\d ]+)*$/.test(v) ? v.split('|') : []; };
const curve = l => { const p = l.slice(1).trim().split(' ').map(Number); let d = `M${p[0]} ${p[1]}`; if (p.length < 5) return d + `L${(p[2] || p[0]) + .1} ${p[3] || p[1]}`; for (let i = 2; i < p.length - 2; i += 2) d += `Q${p[i]} ${p[i + 1]} ${(p[i] + p[i + 2]) / 2} ${(p[i + 1] + p[i + 3]) / 2}`; return d + `L${p[p.length - 2]} ${p[p.length - 1]}`; };
const inkSvg = L => L.map(l => { const c = INK[l[0]]; return `<path d="${curve(l)}" stroke="${c[0]}" stroke-width="${c[1]}" opacity="${c[2]}"/>`; }).join('');
function inkPut(n, L) { const h = inkSvg(L), f = e => { let v = e.querySelector(':scope>.ink'); if (!h) { if (v) v.remove(); return; } if (!v) { v = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); v.setAttribute('viewBox', '0 0 794 1123'); v.setAttribute('class', 'ink'); e.append(v); } if (v.dataset.h !== h) { v.innerHTML = h; v.dataset.h = h; } };
  const p = $('pages').children[n - 1]; if (!p) return; f(p); if (slots.has(n)) f(slots.get(n)); if (G) G.el.querySelectorAll(`.leaf .pg[data-n="${n}"]`).forEach(f); if (wallFor) { const m = grid.querySelector(`[data-p="${n}"] .pg`); if (m) f(m); } }
function inks() { if (!pages.length || dirty[doc] || !D) return; for (let n = 1; n <= pages.length; n++) inkPut(n, draws && draws.l && draws.n === n ? inkOf(n).concat(draws.l) : inkOf(n)); }
function inkAt(e) { for (const n of here()) { const r = slot(n).getBoundingClientRect(); if (e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom) return { n, x: Math.round((e.clientX - r.left) / r.width * 794), y: Math.round((e.clientY - r.top) / r.height * 1123) }; } return null; }
function inkSave(n, L) { const v = L.join('|'); if (v.length > 40000) { say('На этой странице больше нет места для пометок'); inkPut(n, inkOf(n)); return; } trail.push([n, inkOf(n)]); if (trail.length > 60) trail.shift(); Store.set(inkKey(n), v); inkPut(n, L); $('kUndo').disabled = false; }
function rub(p) { const L = inkOf(p.n), K = L.filter(l => { const q = l.slice(1).trim().split(' ').map(Number); for (let i = 0; i < q.length; i += 2) if (Math.hypot(q[i] - p.x, q[i + 1] - p.y) < 16) return false; return true; }); if (K.length !== L.length) inkSave(p.n, K); }
function inkDown(e) { const p = inkAt(e); if (!p || fl) return; e.preventDefault(); draws = { id: e.pointerId, n: p.n, l: pencil === 'e' ? '' : pencil + p.x + ' ' + p.y, x: p.x, y: p.y }; if (pencil === 'e') { rub(p); return; } try { st.setPointerCapture(e.pointerId); } catch (x) {} inkPut(p.n, inkOf(p.n).concat(draws.l)); }
function inkMove(e) { if (e.pointerId !== draws.id) return; for (const q of e.getCoalescedEvents && e.getCoalescedEvents().length ? e.getCoalescedEvents() : [e]) { const p = inkAt(q); if (!p || p.n !== draws.n) continue; if (pencil === 'e') { rub(p); continue; } if (Math.hypot(p.x - draws.x, p.y - draws.y) < 3) continue; draws.x = p.x; draws.y = p.y; draws.l += ` ${p.x} ${p.y}`; } if (pencil !== 'e') inkPut(draws.n, inkOf(draws.n).concat(draws.l)); }
function inkUp(e) { if (e.pointerId !== draws.id) return; const d = draws; draws = null; if (d.l && pencil) inkSave(d.n, inkOf(d.n).concat(d.l)); }
function pen(c) { if (c && !pencil) { if (popped) pop(false); lens(false); unpeek(); stop(); } pencil = c || ''; if (draws) { const n = draws.n; draws = null; inkPut(n, inkOf(n)); } press($('tPen'), !!c); $('aPen').hidden = !c; st.classList.toggle('pen', !!c); $('aPen').querySelectorAll('[data-c]').forEach(b => press(b, b.dataset.c === c)); }
$('aPen').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.c) pen(b.dataset.c); else if (b.id === 'kUndo') { const u = trail.pop(); if (u) { Store.set(inkKey(u[0]), u[1].join('|')); inkPut(u[0], u[1]); if (!here().includes(u[0])) to(u[0]); } b.disabled = !trail.length; } };

/* ---------- лента-закладка ---------- */
let rib = 0; try { rib = +localStorage.getItem('garderob-ribbon') || 0; } catch (e) {}
function ribbon(sw) { const e = G.el.querySelector('.rb'), on = doc === 'a' && rib > 0 && rib <= pages.length, cur = on && at(rib) === s; press($('tRib'), cur); $('tRib').disabled = doc !== 'a'; e.hidden = !on; if (!on) return; e.classList.toggle('in', cur); e.textContent = rib; const t = cur ? `Закладка на странице ${rib}` : `Открыть закладку, страница ${rib}`; e.title = t; e.setAttribute('aria-label', t);
  if (sw && !calm.matches) e.animate([{ rotate: '0deg' }, { rotate: '13deg' }, { rotate: '-8deg' }, { rotate: '4deg' }, { rotate: '-2deg' }, { rotate: '0deg' }], { duration: 900, easing: 'ease-in-out' }); }
function lay() { const n = here().slice(-1)[0]; rib = rib && at(rib) === s ? 0 : n; try { rib ? localStorage.setItem('garderob-ribbon', rib) : localStorage.removeItem('garderob-ribbon'); } catch (e) {} ribbon(); const e = G.el.querySelector('.rb'); if (rib && !calm.matches) e.animate([{ clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: 520, easing: 'cubic-bezier(.3,.8,.3,1)' }); say(rib ? `Закладка на странице ${rib}` : 'Закладка убрана'); }

let sayT = 0; function say(t) { const e = $('aBack').nextElementSibling; e.textContent = t; e.hidden = false; $('aSay').textContent = t; clearTimeout(sayT); sayT = setTimeout(() => { e.hidden = true; }, 2200); }
$('tPop').onclick = () => { stop(); pop(!popped); }; $('tLens').onclick = () => lens(!lensOn); $('tPen').onclick = () => { shutWall(); pen(pencil ? '' : 'r'); }; $('tRib').onclick = () => { if (G && !fl) lay(); };

/* ---------- полная анимация страницы, по кнопке повтора ---------- */
function halt() { run.forEach(a => { try { a.finish(); } catch (e) {} }); run = []; }
function alive(again) { // содержимое страниц разворота появляется при первом просмотре
  if (!G || calm.matches || $('p-album').hidden) return; if (again) halt(); here().forEach(n => { const e = slot(n); if (seen[doc].has(n) && !again) return; seen[doc].add(n); if (again) { const a = run.length; play(e, n); run.slice(a).forEach(x => { x.playbackRate = 1.5; }); } else glint(e, n); });
}
function play(e, n) {
  const P = pages[n - 1], all = (q, r) => [...(r || e).querySelectorAll(q)], A = (el, k, delay, duration, easing) => { const a = el.animate(k, { delay, duration, easing: easing || 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards' }); run.push(a); return a; };
  const show = (l, d, gap, k) => l.forEach((x, i) => A(x, k || [{ opacity: 0, transform: 'translateX(-14px)' }, { opacity: 1, transform: 'none' }], d + Math.min(i, 40) * gap, 420)), wipe = (x, d) => A(x, [{ clipPath: 'inset(0 100% 0 0)', opacity: .4 }, { clipPath: 'inset(0 0 0 0)', opacity: 1 }], d, 800), up = [{ opacity: 0, transform: 'translateY(26px)' }, { opacity: 1, transform: 'none' }], pop = [{ opacity: 0, transform: 'scale(0)' }, { opacity: 1, transform: 'scale(1.5)', offset: .6 }, { opacity: 1, transform: 'none' }];
  if (P.cover) { A(e.querySelector('img'), [{ transform: 'scale(1.09)' }, { transform: 'none' }], 0, 2600); show(all('.ct>*'), 350, 160, up); show(all('.bandm>div'), 650, 120, up); return; }
  if (P.put) { // лист раскроя: резы по порядку, детали отделяются
    const v = e.querySelector('.bk>svg'), T = 2600 / P.cuts, C = [...v.children].filter(x => /^(path|circle|text)$/.test(x.tagName));
    all('g[data-i]', v).forEach(g => A(g, [{ opacity: 0 }, { opacity: 1 }], 150 + P.put[g.dataset.i] * T, 380));
    for (let i = 0; i < C.length; i += 3) { const d = 100 + (+C[i + 2].textContent - 1) * T, l = C[i]; l.setAttribute('pathLength', 1); l.style.strokeDasharray = 1; const a = A(l, [{ strokeDashoffset: 1, stroke: '#ffb020', strokeWidth: '30px' }, { strokeDashoffset: 0, stroke: '#ff7a1a', strokeWidth: '18px', offset: .6 }, { strokeDashoffset: 0, strokeWidth: '5px' }], d, 520, 'ease-out'); a.onfinish = a.oncancel = () => { l.style.strokeDasharray = ''; l.removeAttribute('pathLength'); }; for (const c of [C[i + 1], C[i + 2]]) { c.style.transformBox = 'fill-box'; c.style.transformOrigin = 'center'; A(c, pop, d + 180, 380); } }
    show(all('tbody tr'), 300, 90); return;
  }
  if (P.sec === 'Детали') { all('.bk').forEach((b, i) => { const d = i * 260; all('.loc path', b).forEach((x, j) => A(x, [{ opacity: 0, transform: 'translate(0,-620px)' }, { opacity: 1, transform: 'translate(0,24px)', offset: .75 }, { opacity: 1, transform: 'none' }], d + 80 + j * 130, 620)); const h = all('[data-h]', b); h.forEach((x, j) => { x.style.transformBox = 'fill-box'; x.style.transformOrigin = 'center'; A(x, pop, d + 260 + j * Math.min(45, 900 / h.length), 360); }); show(all('.hl div', b), d + 420, 70); show(all('tr', b), d + 60, 60); }); return; }
  if (P.live) { all('.live').forEach((x, i) => { wipe(x.querySelector('img'), i * 260); movie(x); }); return; }
  all('.bk svg').forEach((v, i) => { const r = all('rect', v), g = Math.min(26, 900 / (r.length || 1)); r.forEach((x, j) => A(x, [{ opacity: 0, transform: 'translate(0,-70px)' }, { opacity: 1, transform: 'none' }], i * 160 + j * g, 460)); show(all('path,text,circle', v), 700 + i * 160, 28, [{ opacity: 0 }, { opacity: 1 }]); });
  all('.steps>div').forEach((x, i) => { wipe(x.querySelector('img'), i * 170); A(x, up, i * 170, 480); }); all('.bk>img').forEach((x, i) => wipe(x, i * 200)); show(all('.cont div'), 80, 38); all('tbody').forEach((b, i) => show([...b.rows], 120 + i * 160, 38)); show(all('li'), 100, 60); show(all('.lb'), 60, 26, [{ opacity: 0, transform: 'scale(.86)' }, { opacity: 1, transform: 'none' }]); show(all('[class^=m-]'), 60, 110, up);
}
/* Живые снимки: двери открываются, шкаф разбирается. Кадры снимаются по одному, пока страница открыта. */
let reel = {};
async function movie(box, now) {
  const kind = box.dataset.live, my = D; if (box.dataset.on || calm.matches) return; box.dataset.on = 1; const im = box.querySelector('img'), on = () => my === D && G && G.el.contains(box) && !$('p-album').hidden;
  try {
    let F = reel[kind]; if (!F) { F = []; const fr = pages.find(p => p.live).frames[kind]; await new Promise(r => setTimeout(r, now ? 0 : 350));
      for (const o of fr) { while (fl && on()) await new Promise(r => setTimeout(r, 120)); if (!on()) return; const i = new Image(); i.src = Scene.shot('front', 698, 450, o); await i.decode(); F.push(i); await new Promise(r => setTimeout(r, 30)); } if (my !== D) return; reel[kind] = F; }
    if (!on()) return; const c = document.createElement('canvas'); c.width = 698; c.height = 450; const x = c.getContext('2d'); box.append(c); const t0 = performance.now(), T = 2600, N = F.length;
    await new Promise(done => { const tick = t => { if (!on()) return done(); const u = (t - t0) / T, k = cl(u < .12 ? 0 : (u - .12) / .88, 0, 1) * (N - 1), i = Math.floor(k); x.globalAlpha = 1; x.drawImage(F[i], 0, 0); if (F[i + 1]) { x.globalAlpha = k - i; x.drawImage(F[i + 1], 0, 0); } if (u < 1) requestAnimationFrame(tick); else done(); }; requestAnimationFrame(tick); });
    const a = c.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 350, fill: 'forwards' }); await a.finished.catch(() => {}); c.remove();
  } catch (e) { box.querySelectorAll('canvas').forEach(c => c.remove()); } finally { delete box.dataset.on; }
}
function rise() { born = true; if (calm.matches) return; st.classList.add('dawn'); setTimeout(() => st.classList.remove('dawn'), 1700); const a = G.el.animate([{ opacity: 0, transform: `translateX(${shift(s)}px) perspective(1800px) translateY(160px) rotateX(58deg) scale(.7)` }, { opacity: 1, transform: `translateX(${shift(s)}px) perspective(1800px) translateY(0) rotateX(0) scale(1)` }], { duration: 1100, easing: 'cubic-bezier(.16,.8,.24,1)' }); alive(); a.onfinish = () => ahead(); }

/* ---------- звук листа: шум через полосовой фильтр ---------- */
let snd = false, ac = null, nz = null;
function rustle(k) { if (!snd) return; try { ac = ac || new (window.AudioContext || webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); if (!nz) { nz = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = nz.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (.6 + .4 * Math.sin(i * .013) * Math.random()); }
  for (let j = 0; j < k; j++) { const t = ac.currentTime + .05 + j * .105, b = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); b.buffer = nz; f.type = 'bandpass'; f.Q.value = .8; f.frequency.setValueAtTime(1400, t); f.frequency.linearRampToValueAtTime(4200, t + .28); f.frequency.linearRampToValueAtTime(1100, t + .62); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.11, t + .16); g.gain.linearRampToValueAtTime(.05, t + .4); g.gain.linearRampToValueAtTime(.13, t + .56); g.gain.linearRampToValueAtTime(0, t + .7); b.connect(f).connect(g).connect(ac.destination); b.start(t, Math.random() * .2, .75); } } catch (e) {} }

/* ---------- содержание: страницы раскладываются из книги ---------- */
const wall = $('wall'), grid = $('toc'); let wallFor = null, TXT = [];
function mini(n, w) { const m = document.createElement('span'); m.className = 'mini'; const e = $('pages').children[n - 1].cloneNode(true), k = w / 794; m.style.cssText = `width:${w}px;height:${Math.round(1123 * k)}px`; e.style.transform = `scale(${k})`; m.append(e); return m; }
function fillWall() {
  const key = done[doc]; if (wallFor === key) return; wallFor = key; grid.replaceChildren(); let sec = null, box = null; TXT = pages.map(p => (p.sec + ' ' + p.title + ' ' + p.html.replace(/<style[^]*?<\/style>/g, '').replace(/<[^>]+>/g, ' ').replace(/&#(\d+);/g, (a, c) => String.fromCharCode(c)).replace(/&\w+;/g, ' ')).toLowerCase());
  pages.forEach((p, i) => { const t = p.sec || 'Начало'; if (t !== sec) { sec = t; const g = document.createElement('section'); g.innerHTML = `<h3 style="--c:${CLR[t] || '#8a6a4f'}">${t}</h3><div></div>`; grid.append(g); box = g.lastChild; } const b = document.createElement('button'); b.dataset.p = i + 1; b.append(mini(i + 1, small() ? Math.floor((innerWidth - 56) / 3) : 128)); b.insertAdjacentHTML('beforeend', `<span><i>${i + 1}</i> ${esc(p.title.replace(/^Детали и отверстия, /, 'Детали, ').replace(/^Сборка, ш/, 'Ш'))}${p.note ? `<small>${esc(p.note)}</small>` : ''}</span>`); box.append(b); });
}
function openWall() {
  if (!G || !wall.hidden) return; stop(); unpeek(); finish(); halt(); if (popped) pop(false); pen(false); lens(false); $('aBack').hidden = true; fillWall(); $('lnote').hidden = doc !== 'l'; $('wq').value = ''; sift(); wall.hidden = false; $('aToc').setAttribute('aria-expanded', true); const P = here(); grid.querySelectorAll('button').forEach(b => { const on = P.includes(+b.dataset.p); b.toggleAttribute('aria-current', on); if (on) b.scrollIntoView({ block: 'center' }); });
  if (calm.matches) { $('wq').focus({ preventScroll: true }); return; } const r = G.el.getBoundingClientRect(), v = wall.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2; let i = 0;
  grid.querySelectorAll('button').forEach(b => { const q = b.getBoundingClientRect(); if (q.bottom < v.top - 50 || q.top > v.bottom + 50) return; const h = Math.sin(+b.dataset.p * 91.7) * 34; b.animate([{ opacity: 0, transform: `translate(${cx - q.left - q.width / 2}px,${cy - q.top - q.height / 2}px) rotate(${h}deg) scale(1.9)` }, { opacity: 1, offset: .35 }, { opacity: 1, transform: 'none' }], { duration: 720, delay: i++ * 16, easing: 'cubic-bezier(.2,.85,.25,1)', fill: 'backwards' }); });
  wall.animate([{ backgroundColor: '#15161700' }, { backgroundColor: '#151617' }], 420); G.el.animate([{ opacity: 1, scale: 1 }, { opacity: 0, scale: .86 }], { duration: 260 }); $('wq').focus({ preventScroll: true });
}
function shutWall(n) {
  if (wall.hidden) return; $('aToc').setAttribute('aria-expanded', false); const b = n && grid.querySelector(`[data-p="${n}"] .mini`), q = b && b.getBoundingClientRect(); wall.hidden = true; if (n) { halt(); s = at(n); place(); lower(); ahead(); } $('aToc').focus({ preventScroll: true });
  if (calm.matches || !G) { if (n) alive(); return; }
  if (!b) { G.el.animate([{ opacity: 0, scale: .86 }, { opacity: 1, scale: 1 }], { duration: 320, easing: 'ease-out' }); return; }
  const m = G.el.querySelector('.sl.' + (left(s) === n ? 'l' : 'r')).getBoundingClientRect(), c = mini(n, G.pw); c.className = 'mini flyer'; c.style.left = m.left + 'px'; c.style.top = m.top + 'px'; $('p-album').append(c); G.el.animate([{ opacity: 0 }, { opacity: 0, offset: .55 }, { opacity: 1 }], 560);
  c.animate([{ transform: `translate(${q.left - m.left}px,${q.top - m.top}px) scale(${q.width / G.pw})` }, { transform: 'none' }], { duration: 520, easing: 'cubic-bezier(.3,.8,.25,1)' }).onfinish = () => { c.remove(); alive(); };
}
function sift() { const q = $('wq').value.trim().toLowerCase(); let hit = TXT.map(() => true); if (q) { const num = q.match(/^№?\s*(\d+)$/); hit = TXT.map(t => t.includes(q)); if (num) { const r = new RegExp('№' + num[1] + '(?!\\d)'), h = TXT.map(t => r.test(t)); if (h.some(Boolean)) hit = h; } }
  let c = 0; grid.querySelectorAll('button').forEach(b => { const on = hit[b.dataset.p - 1]; c += on; b.classList.toggle('dim', !on); b.classList.toggle('hit', !!q && on); }); grid.querySelectorAll('section').forEach(g => g.classList.toggle('none', !g.querySelector('button:not(.dim)'))); $('wn').textContent = q ? (c ? `Найдено страниц: ${c}` : 'Ничего не найдено') : `Страниц: ${pages.length}`; }
$('aToc').onclick = () => wall.hidden ? openWall() : shutWall(); $('wx').onclick = () => shutWall(); $('wq').oninput = sift; $('wq').onkeydown = e => { if (e.key === 'Enter') { const b = grid.querySelector('button:not(.dim)'); if (b) shutWall(+b.dataset.p); } };
grid.onclick = e => { const b = e.target.closest('[data-p]'); if (b) shutWall(+b.dataset.p); };

/* ---------- панель управления ---------- */
const press = (b, on) => b.setAttribute('aria-pressed', on);
function stop() { if (!auto) return; clearInterval(auto); auto = 0; press($('aPlay'), false); }
$('aPlay').onclick = () => { if (auto) return stop(); if (!G) return; press($('aPlay'), true); if (s >= last()) go(0); else turn(1); auto = setInterval(() => { if ($('p-album').hidden || s >= last()) return stop(); if (!document.hidden && !fl) turn(1); }, 5200); };
$('aPrev').onclick = () => { stop(); turn(-1); }; $('aNext').onclick = () => { stop(); turn(1); }; $('aRe').onclick = () => { shutWall(); finish(); alive(true); }; $('aSnd').onclick = () => { snd = !snd; press($('aSnd'), snd); rustle(1); };
$('aZoom').onclick = () => { if (!G) return; shutWall(); stop(); finish(); if (popped) flat(); lens(false); zoom = !zoom; press($('aZoom'), zoom); render(); if (zoom) st.scrollTo((st.scrollWidth - st.clientWidth) / 2, 0); if (!calm.matches && G) G.el.animate([{ opacity: .2, scale: zoom ? .8 : 1.15 }, { opacity: 1, scale: 1 }], { duration: 320, easing: 'ease-out' }); };
$('aNum').onchange = e => { stop(); const n = parseInt(e.target.value, 10); if (n) to(n); if (!fl) place(); e.target.blur(); }; $('aNum').onfocus = e => e.target.select();
$('aBar').oninput = e => { stop(); const i = +e.target.value, n = real(right(i)) ? right(i) : left(i), p = $('aPeek'), r = e.target.getBoundingClientRect(); e.target.style.setProperty('--p', 100 * i / (last() || 1) + '%'); if (p.dataset.n !== '' + n) { p.dataset.n = n; const b = document.createElement('b'); b.textContent = `${n}. ${pages[n - 1].title}`; p.replaceChildren(mini(n, 128), b); } p.hidden = false; p.style.left = cl(r.left + 8 + (r.width - 16) * i / (last() || 1), 90, innerWidth - 90) - $('p-album').getBoundingClientRect().left + 'px'; };
$('aBar').onchange = e => { $('aPeek').hidden = true; const i = +e.target.value; if (i !== s) go(i); }; for (const x of ['blur', 'pointerup']) $('aBar').addEventListener(x, () => { $('aPeek').hidden = true; });
$('aDoc').onclick = e => { const d = e.target.dataset.d; if (d && d !== doc) { stop(); pickDoc(d); } };
if (!document.fullscreenEnabled) $('aFull').hidden = true; $('aFull').onclick = () => { if (document.fullscreenElement) document.exitFullscreen(); else $('p-album').requestFullscreen().catch(() => { $('aFull').hidden = true; }); };
let qt = 0; const wake = () => { $('p-album').classList.remove('quiet'); clearTimeout(qt); if (document.fullscreenElement === $('p-album')) qt = setTimeout(() => { if (wall.hidden && !$('aDock').contains(document.activeElement)) $('p-album').classList.add('quiet'); }, 2600); }; for (const x of ['pointermove', 'pointerdown', 'keydown']) $('p-album').addEventListener(x, wake); document.addEventListener('fullscreenchange', () => { if (document.activeElement) document.activeElement.blur(); wake(); });
function pickDoc(d) { finish(); flat(); pen(false); lens(false); back = 0; trail = []; $('kUndo').disabled = true; $('aBack').hidden = true; $('tPop').disabled = d !== 'a'; doc = d; s = 0; G = null; born = false; wall.hidden = true; document.querySelectorAll('#aDoc button').forEach(q => press(q, q.dataset.d === d)); return show(); }
$('aPrint').onclick = () => print(); if (window.claude) $('aPrint').hidden = true; // на claude.ai печать из страницы запрещена
addEventListener('keydown', e => { if ($('p-album').hidden || !G || document.querySelector('dialog[open]') || e.ctrlKey || e.metaKey || e.altKey) return; if (!wall.hidden) { if (e.key === 'Escape') { e.preventDefault(); shutWall(); } return; } if (e.target.tagName === 'INPUT') return; const k = { ArrowRight: 1, PageDown: 1, ArrowLeft: -1, PageUp: -1 }[e.key]; if (k) turn(k); else if (e.key === 'Home') go(0); else if (e.key === 'End') go(last()); else if (e.code === 'KeyM') { $('tPop').click(); return; } else if (e.code === 'KeyL') { $('tLens').click(); return; } else if (e.code === 'KeyP') { $('tPen').click(); return; } else if (e.code === 'KeyB') { $('tRib').click(); return; } else if (e.key === 'Escape') { if (popped) pop(false); pen(false); lens(false); return; } else return; stop(); e.preventDefault(); });
let want = 0, size = ''; const ro = new ResizeObserver(() => { const z = st.clientWidth + 'x' + (small() ? 0 : st.clientHeight); if (dirty[doc] || $('p-album').hidden || !st.clientWidth || z === size && G) return; size = z; const n = G ? right(s) : 1; if (tl && tl < 1) { tl = popped ? 1 : 0; cancelAnimationFrame(popRaf); } if (layout()) { s = cl(at(Math.min(n, pages.length)), 0, last()); place(); ahead(); } }); ro.observe(st);
async function show() {
  const my = doc, fresh = dirty[my]; if (fresh) { G = null; st.innerHTML = `<p class="load">${my === 'a' ? 'Собираю альбом...' : 'Собираю бирки...'}</p>`; if (document.fonts) await document.fonts.ready; await Mats.ready(); await new Promise(r => setTimeout(r, 30)); if (dirty[my]) { my === 'a' ? make() : labels(); dirty[my] = false; reel = my === 'a' ? {} : reel; } if (my !== doc) return; }
  use(); stamps(); inks(); if (G && !fresh && G.el.isConnected && G.for === done[doc]) { if (want) { const n = want; want = 0; go(at(n)); } return; }
  size = st.clientWidth + 'x' + (small() ? 0 : st.clientHeight); if (want) { G = { one: single() }; s = at(want); want = 0; } render();
}
return { set(d) { D = d; stop(); drop(); flat(); trail = []; $('kUndo').disabled = true; draws = null; clearTimeout(idle); peek = null; dirty = { a: true, l: true }; $('pages').innerHTML = ''; G = null; wallFor = null; wall.hidden = true; }, get pages() { return pages; }, get at() { return s; }, get busy() { return !!fl; }, to, show, doc: pickDoc };
})();
