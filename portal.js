/* Портал: вкладки, списки, детализация, выгрузка */
{
const $ = i => document.getElementById(i), { f1, esc, col, GR } = Draw, C = WC, MK = C.MK, nf = (v, d) => v.toFixed(d === undefined ? 1 : d).replace('.', ',');
const pl = (n, a, b, c) => { const m = n % 100, k = n % 10; return n + ' ' + (m > 10 && m < 20 ? c : k === 1 ? a : k > 1 && k < 5 ? b : c); };
const NC = {}, nest = k => { const key = k + JSON.stringify(b.rows.filter(r => r.mat === k).map(r => [r.n, r.cL, r.cW, r.qty])); return NC[key] || (NC[key] = C.nest(b.rows, k, 260)); }; // раскрой зависит только от размеров и количества деталей
let b, sheets, T, HARD, curS = 0, curV = 0, order = true;
const TABS = ['model', 'cut', 'holes', 'film', 'spec', 'buy', 'album'], SH = () => MK.flatMap(k => sheets[k].map((s, i) => ({ k, i, s })));

function route() { const raw = location.hash.slice(1), ln = Link.parse(raw); if (ln) { follow(ln); return; } if ($('guest').classList.contains('bad')) banner(); const t = raw === 'labels' ? 'album' : TABS.includes(raw) ? raw : 'model'; for (const x of TABS) $('p-' + x).hidden = x !== t; document.querySelectorAll('#nav a').forEach(a => { const on = a.hash === '#' + t; on ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'); if (on) a.scrollIntoView({ block: 'nearest', inline: 'nearest' }); }); Film.show(t === 'film'); if (raw === 'labels') Album.doc('l'); else if (t === 'album') Album.show(); if (t === 'spec') progress(); }
const go = t => { if (location.hash === '#' + t) route(); else location.hash = t; scrollTo(0, 0); };
const PAINT = { F: '#ecddc8', B: '#707070', H: '#7a7a7a' }, sw = k => `background:${k === 'D' ? `url(${TEX.D}) center/cover` : PAINT[k]}`;
document.head.insertAdjacentHTML('beforeend', `<style>${MK.map(k => `.m-${k}{${sw(k)}}`).join('')}</style>`);
addEventListener('hashchange', () => { if ($('pc').open) $('pc').close(); route(); });

/* ---------- правая панель 3D ---------- */
let sel = null, opened = 'doors', tryK = '', guest = null;
const TRY = [['Белый', '#f2f1ed'], ['Кашемир', '#d9cdbd'], ['Светло-серый', '#c3c4c3'], ['Графит', '#3f4245'], ['Шалфей', '#9aa593'], ['Синий', '#3c4f63'], ['Терракота', '#a5604a']], SETS = [['Кашемир и графит', '#d9cdbd', '#3f4245', 0], ['Белый и дуб', '#f2f1ed', '#c3c4c3', 0], ['Шалфей и дуб', '#9aa593', '#d9cdbd', 0], ['Графит и дуб', '#3f4245', '#3f4245', 0], ['Синий и белый', '#3c4f63', '#f2f1ed', '#d9cdbd'], ['Терракота и кашемир', '#a5604a', '#d9cdbd', 0]], NAME = { F: 'фасадов', B: 'корпуса', D: 'панели и тумбы' };
function trio() { const on = ['F', 'B', 'D'].filter(k => Scene.tint(k));
  $('card').innerHTML = `<h2>Материалы</h2><div class="trio">${['F', 'B', 'D'].map(k => { const t = Scene.tint(k); return `<button data-try="${k}" aria-expanded="${tryK === k}"><i class="sw m-${k}"${t ? ` style="background:${t.img ? `url(${t.img.src}) center/cover` : t.color}"` : ''}></i><span>${esc(C.MAT[k].name.replace(/^Л?ДСП | 18 мм$/g, ''))}<small>${t ? 'примерка: ' + esc(t.name) : `${C.MAT[k].use}, ${pl(sheets[k].length, 'лист', 'листа', 'листов')}`}</small></span></button>${tryK === k ? `<div class="try"><p class="mut small">Примерить другой цвет для ${NAME[k]}. Меняется только картинка, раскрой и закупка остаются.</p><div class="pal">${TRY.map(([n, c]) => `<button data-c="${c}" data-nm="${n}" title="${n}" aria-label="${n}" aria-pressed="${!!t && t.color === c}" style="background:${c}"></button>`).join('')}${k === 'D' ? '' : `<button data-oak="1" title="Дуб K537" aria-label="Дуб K537" aria-pressed="${!!t && t.oak === 1}" style="${sw('D')}"></button>`}</div><div class="row"><label class="pick">Свой цвет<input type="color" id="tC" value="${t && t.color ? t.color : '#c8b89c'}"></label><label class="pick">Фото декора<input type="file" id="tF" accept="image/*"></label>${t ? '<button data-back="1">Вернуть</button>' : ''}</div></div>` : ''}`; }).join('')}</div>${tryK ? '' : `<p class="mut small">Готовые сочетания, только для примерки:</p><div class="sets">${SETS.map(([n, f, k, d], i) => `<button data-set="${i}" title="${n}" aria-label="${n}" aria-pressed="${setOn(i)}"><i style="background:${f}"></i><i style="background:${k}"></i><i style="${d ? 'background:' + d : sw('D')}"></i></button>`).join('')}</div>`}${on.length ? `<div class="row"><button data-cmp="1" aria-pressed="${!!Scene.is('cmp')}">Сравнить</button>${tryK ? '' : '<button data-back="all">Вернуть свои декоры</button>'}</div>` : ''}`; }
const tn = (c, n) => c ? { color: c, name: n } : null, setOn = i => { const [, f, k, d] = SETS[i], c = q => { const t = Scene.tint(q); return t ? t.color || 1 : 0; }; return c('F') === f && c('B') === k && c('D') === d; };
const wear = v => { Scene.wear({ [tryK]: v }); trio(); };
function card(q) {
  sel = q && q.n ? q.n : null; const c = $('card');
  if (!q) { trio(); return; }
  if (!q.n) { c.innerHTML = `<h2>${esc(q.name)}</h2><p class="mut">Покупное изделие или отметка, в раскрой не входит.</p><div class="row"><button data-a="x">Снять выделение</button></div>`; return; }
  const r = b.rows[q.n - 1], e = r.e.map(x => C.EDGE[x].s), v = b.variants.find(v => v.ids.includes(q.id));
  c.innerHTML = `<h2>№${r.n} ${esc(r.name)}</h2><div class="big">${f1(r.L)} x ${f1(r.W)} x ${r.mat === 'H' ? 3 : 18} мм</div><dl><dt>Материал</dt><dd><i class="sw m-${r.mat}"></i>${esc(C.MAT[r.mat].short)}</dd><dt>Количество</dt><dd>${r.qty} шт.</dd><dt>Кромка</dt><dd>длина ${esc(e[0])} / ${esc(e[1])}, ширина ${esc(e[2])} / ${esc(e[3])}</dd><dt>Вес</dt><dd>${nf(r.L * r.W * (r.mat === 'H' ? 3 * 850 : 18 * 680) / 1e9)} кг</dd><dt>Отверстия</dt><dd>${v && v.holes.length ? v.holes.length + ' в детали' : 'нет'}${v && v.cut.length ? `, вырезов ${v.cut.length}` : ''}</dd>${r.note ? `<dt>Заметка</dt><dd>${esc(r.note)}</dd>` : ''}</dl><div class="row"><button data-a="h" data-v="${b.variants.indexOf(v)}">Чертеж</button><button data-a="s">На листе</button><button data-a="z">Приблизить</button><button data-a="i">Скрыть</button><button data-a="q">На телефон</button><button data-a="x">Снять</button></div>`;
}
function groups2() {
  const t = $('q2').value.trim().toLowerCase();
  $('groups').innerHTML = Scene.LAY.map(([k, name]) => { const codes = [...new Set(b.parts.filter(q => q.layer === k).map(q => q.n))].map(n => b.rows[n - 1]).filter(r => !t || (r.n + ' ' + r.name).toLowerCase().includes(t)); if (!codes.length) return ''; const ex = t || opened === k, cnt = codes.reduce((a, r) => a + r.qty, 0), on = Scene.vis(k);
    return `<div class="grp"><div class="gh"><button class="gt" data-g="${k}" aria-expanded="${!!ex}">${name}<i>${cnt}</i></button><button class="eye" data-e="${k}" aria-pressed="${on}" aria-label="${name}: показывать на модели">${on ? 'Скрыть' : 'Показать'}</button></div>${ex ? `<div class="list">${codes.map(r => `<button data-n="${r.n}" aria-pressed="${r.n === sel}"><b>${r.n}</b><span>${esc(r.name)}<small>${f1(r.L)} x ${f1(r.W)} мм</small></span><i>${r.qty} шт.</i></button>`).join('')}</div>` : ''}</div>`; }).join('') || '<p class="mut">Ничего не найдено.</p>';
  if (Scene.hidden) $('groups').insertAdjacentHTML('afterbegin', `<div class="row"><button data-un="1">Вернуть скрытые детали: ${Scene.hidden}</button></div>`);
}
const show3d = n => { const q = b.parts.find(q => q.n === n); opened = q.layer; Scene.pick(n); card(q); groups2(); };
$('groups').onclick = e => { const x = e.target.closest('button'); if (!x) return; const d = x.dataset; if (d.un) { Scene.unhide(); groups2(); } else if (d.g) { opened = opened === d.g ? '' : d.g; groups2(); $('groups').querySelector(`[data-g="${d.g}"]`).focus(); } else if (d.e) { Scene.layer(d.e, !Scene.vis(d.e)); groups2(); } else if (+d.n === sel) { Scene.clear(); card(null); groups2(); } else show3d(+d.n); };
$('card').onclick = e => { const x = e.target.closest('button'); if (!x) return; const d = x.dataset; if (d.try) { tryK = tryK === d.try ? '' : d.try; trio(); const f = $('card').querySelector(`[data-try="${d.try}"]`); if (f) f.focus(); } else if (d.c) wear({ color: d.c, name: d.nm }); else if (d.oak) { const i = new Image(); i.onload = () => wear({ img: i, name: 'дуб K537', oak: 1 }); i.src = TEX.D; } else if (d.back) { Scene.wear(d.back === 'all' ? { F: null, B: null, D: null } : { [tryK]: null }); trio(); } else if (d.set) { const q = SETS[d.set], n = q[0].toLowerCase(); Scene.wear(setOn(+d.set) ? { F: null, B: null, D: null } : { F: tn(q[1], n), B: tn(q[2], n), D: tn(q[3], n) }); trio(); } else if (d.cmp) { Scene.tool('cmp'); trio(); say3(Scene.is('cmp') ? 'Слева исходные декоры, справа примерка. Границу можно двигать.' : ''); } else if (d.a === 'z') Scene.focus(); else if (d.a === 'q') share(); else if (d.a === 'i') { Scene.hide(); card(null); groups2(); } else if (d.a === 'x') { Scene.clear(); card(null); groups2(); } else if (d.a === 'h') { curV = +d.v; drawParts(); drawPart(); go('holes'); } else if (d.a === 's') { curS = SH().findIndex(q => q.s.put.some(p => p.n === sel)); hot = sel; drawSheet(); go('cut'); } };
$('card').addEventListener('input', e => { if (e.target.id === 'tC') Scene.paint(tryK, { color: e.target.value, name: 'свой цвет' }); });
$('card').addEventListener('change', e => { if (e.target.id === 'tC') trio(); if (e.target.id === 'tF' && e.target.files[0]) { const r = new FileReader(); r.onload = () => { const i = new Image(); i.onload = () => wear({ img: i, name: 'ваше фото' }); i.onerror = () => say3('Этот файл не открывается как картинка.'); i.src = r.result; }; r.readAsDataURL(e.target.files[0]); } });
let s3 = 0; const say3 = t => { $('say3').textContent = t; clearTimeout(s3); s3 = setTimeout(() => $('say3').textContent = '', 3000 + t.length * 45); };
const HINT = { tape: 'Нажмите на две точки. Замер сам прилипает к углам и кромкам.', xray: '', cut: '', shelf: '', things: 'Вещи нарисованы для масштаба, размеры примерные.', eve: '', walk: matchMedia('(pointer:coarse)').matches ? 'Круг справа: идти. Палец по экрану: смотреть. Нажмите на дверь или ящик, чтобы открыть.' : 'W A S D или стрелки: идти, Shift быстрее. Мышь с зажатой кнопкой: смотреть. Нажмите на дверь или ящик, чтобы открыть.' };
const tools = k => { say3(''); document.querySelectorAll('#tools [data-t]').forEach(x => x.setAttribute('aria-pressed', Scene.is(x.dataset.t))); };
$('tools').onclick = async e => { const x = e.target.closest('button'); if (!x) return; const d = x.dataset; if (d.t) { const on = Scene.tool(d.t); say3(!on ? '' : d.t === 'led' ? `Лента под полками, ${nf(Scene.led)} м. Горит, когда двери открыты. В закупку не входит.` : HINT[d.t] || ''); } else if (d.do === 'help') $('help').showModal(); else if (d.do === 'ar') $('ar').showModal(); else if (d.do === 'full') full(); else if (d.do === 'photo') { say3('Готовлю снимок...'); const f = await Scene.photo(); if (f) await save('garderob-3d.png', f); say3($('msg').textContent); } };
const full = () => { if (document.fullscreenElement) document.exitFullscreen(); else $('p-model').querySelector('.work').requestFullscreen().catch(() => say3('Браузер не разрешил полный экран.')); };
if (!document.fullscreenEnabled) $('tools').querySelector('[data-do=full]').hidden = true;
$('helpX').onclick = () => $('help').close(); $('help').onclick = e => { if (e.target === $('help')) $('help').close(); };
addEventListener('keydown', e => { if ($('p-model').hidden || document.querySelector('dialog[open]') || e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) && !/^(range|checkbox)$/.test(e.target.type)) return; const c = e.code, T1 = { KeyR: 'tape', KeyS: 'cut', KeyX: 'xray', KeyV: 'things', KeyL: 'eve', KeyP: 'walk', KeyI: 'led', KeyK: 'shelf' }, B1 = { KeyD: 'bDoors', KeyB: 'bDraw', KeyN: 'bTum', KeyM: 'bDim', KeyE: 'bBoom', KeyT: 'bTags' };
  if (T1[c]) $('tools').querySelector(`[data-t=${T1[c]}]`).click(); else if (B1[c]) $(B1[c]).click(); else if (c === 'KeyF' && document.fullscreenEnabled) full(); else if (/^Digit[1-6]$/.test(c)) Scene.key(c[5]); else if (c === 'Escape') { Scene.key(c); } else return; e.preventDefault(); });
$('q2').oninput = groups2;
const picked = q => { if (q && q.n) opened = q.layer; card(q); groups2(); const a = $('groups').querySelector('[data-n][aria-pressed=true]'); if (a && innerWidth > 760) a.scrollIntoView({ block: 'nearest' }); };

/* ---------- отметки работ ---------- */
const sig = s => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h.toString(36); };
// ключ зависит от раскладки: после смены размеров старая отметка не переносится на другой лист
const kS = q => `cut-${q.k}${q.i + 1}-${sig(q.s.put.map(p => [p.n, p.x, p.y, p.w, p.h].map(Math.round).join()).join(';'))}`;
const kV = v => `drill-${v.n}-${sig([v.key, v.L, v.W, ...v.holes.map(h => [h.kind, h.u, h.v])].join())}`, kA = i => `step-${i + 1}`;
const marks = () => ({ cut: SH().map(kS), drill: b.variants.filter(v => v.holes.length || v.cut.length).map(kV), step: Film.STEPS.map((_, i) => kA(i)), buy: BUY.filter(x => !/^job/.test(x.id)).map(x => 'buy-' + x.id) });
const press = (id, k, a, z) => { const on = Store.has(k); $(id).setAttribute('aria-pressed', on); $(id).textContent = on ? z : a; };
const chapKey = i => { const c = Film.chaps[i]; return c.ph === 0 ? kS(SH()[i]) : c.ph === 1 ? kV(c.v) : kA(Film.chaps.slice(0, i).filter(x => x.ph === 2).length); };
function progress() { const m = marks(), n = l => l.filter(Store.has).length;
  $('prog').innerHTML = [['buy', 'Куплено', 'позиций', 'buy'], ['cut', 'Распилено', 'листов', 'cut'], ['drill', 'Просверлено', 'видов деталей', 'holes'], ['step', 'Собрано', 'шагов', 'film']].map(([k, t, u, h]) => `<a href="#${h}"><b>${t}</b><progress max="${m[k].length}" value="${n(m[k])}" aria-label="${t}"></progress><span>${n(m[k])} из ${m[k].length} ${u}</span></a>`).join(''); $('stT').textContent = $('stB').textContent = Store.text; }

/* ---------- раскрой ---------- */
let hot = 0;
function drawSheet() {
  const L = SH(); curS = Math.max(0, Math.min(curS, L.length - 1)); const { k, i, s } = L[curS], m = C.MAT[k];
  $('sheets').innerHTML = L.map((q, n) => `<button data-s="${n}" aria-pressed="${n === curS}"><i class="sw m-${q.k}"></i><span>${esc(C.MAT[q.k].short)}, лист ${q.i + 1}<small>${C.MAT[q.k].L} x ${C.MAT[q.k].W} мм, ${pl(q.s.cuts.length, 'рез', 'реза', 'резов')}</small></span><i>${Store.has(kS(q)) ? 'распилен' : Math.round(q.s.used * 100) + ' %'}</i></button>`).join('');
  $('sheet').innerHTML = `<svg viewBox="-6 -6 ${m.L + 12} ${m.W + 12}" role="img" aria-label="Раскрой ${esc(m.short)}, лист ${i + 1}">${Draw.sheet(s, k, { order, hot })}</svg>`;
  $('sheetT').textContent = `${m.short}, лист ${i + 1}`; $('sheetI').textContent = `${m.name}, ${m.L} x ${m.W} мм. Занято ${Math.round(s.used * 100)} %, ${pl(s.cuts.length, 'рез', 'реза', 'резов')} (${nf(s.len)} м), из них 4 на обрезку края.` + (s.rest[0] ? ` Крупный остаток ${Math.floor(s.rest[0].w)} x ${Math.floor(s.rest[0].h)} мм.` : '');
  press('kCut', kS(L[curS]), 'Отметить: распилен', 'Лист распилен'); $('b3dS').hidden = !hot;
  const c = {}; s.put.forEach(q => c[q.n] = (c[q.n] || 0) + 1);
  $('sheetL').innerHTML = Object.keys(c).map(n => { const r = b.rows[n - 1]; return `<button data-n="${n}" aria-pressed="${+n === hot}"><b>${n}</b><span>${esc(r.name)}<small>${f1(r.cL)} x ${f1(r.cW)}</small></span><i>${c[n]} шт.</i></button>`; }).join('');
}
$('sheets').onclick = e => { const x = e.target.closest('[data-s]'); if (x) { curS = +x.dataset.s; hot = 0; drawSheet(); } };
$('sheet').onclick = $('sheetL').onclick = e => { const x = e.target.closest('[data-n]'); if (x) { hot = hot === +x.dataset.n ? 0 : +x.dataset.n; drawSheet(); } };
$('bOrder').onclick = e => { order = !order; e.target.setAttribute('aria-pressed', order); drawSheet(); };
$('kCut').onclick = () => { const k = kS(SH()[curS]); Store.set(k, !Store.has(k)); }; $('b3dS').onclick = () => { show3d(hot); go('model'); };
$('bShop').onclick = () => Shop.open(curS);
/* поиск: разделы, детали, листы, инструменты, фурнитура */
Shop.init({ key: kS, list: SH, rows: () => b.rows, done(i) { curS = i; drawSheet(); progress(); }, search: () => { const tl = (k, t) => ({ g: 'Инструмент', t, d: '3D-модель', f() { go('model'); if (!Scene.is(k)) $('tools').querySelector(`[data-t=${k}]`).click(); } });
  return [...[...document.querySelectorAll('#nav a')].map(a => ({ g: 'Раздел', t: a.textContent, f: () => go(a.hash.slice(1)) })), { g: 'Раздел', t: 'Бирки на детали', d: 'лист А4, 24 бирки', f: () => go('labels') }, { g: 'Раздел', t: 'Открыть на телефоне', d: 'QR-код и ссылка', f: share }, { g: 'Раздел', t: 'Размеры под замер', d: 'ширина ниши, высота, левая панель', f() { go('spec'); $('pW').scrollIntoView({ block: 'center' }); $('pW').focus(); } }, { g: 'Инструмент', t: 'Смотреть фильм', d: 'от листа до готового шкафа', f: () => $('toFilm').click() }, { g: 'Инструмент', t: 'Разобрать на детали', d: '3D-модель', f() { go('model'); if ($('boom').value === '0') $('bBoom').click(); } }, tl('walk', 'Прогулка по комнате'), tl('shelf', 'Переставить полки'), tl('led', 'Подсветка'), tl('eve', 'Вечерний свет'), tl('things', 'Вещи в шкафу'), tl('tape', 'Рулетка'), tl('cut', 'Разрез'), tl('xray', 'Рентген, крепеж'), { g: 'Файл', t: 'DXF для станка с ЧПУ', d: 'сверление и раскрой, архив', f() { go('spec'); $('cnc').click(); } }, { g: 'Файл', t: '3D-модель и AR', d: 'USDZ для iPhone, GLB', f: () => $('ar').showModal() },
    ...SH().map((q, i) => ({ g: 'Лист', t: `Режим цеха: ${C.MAT[q.k].short}, лист ${q.i + 1}`, d: `${pl(q.s.cuts.length, 'рез', 'реза', 'резов')}, ${pl(q.s.put.length, 'деталь', 'детали', 'деталей')}`, f() { curS = i; drawSheet(); go('cut'); Shop.open(i); } })),
    ...b.rows.map(r => ({ g: 'Деталь', n: String(r.n), t: r.name, d: `${f1(r.L)} x ${f1(r.W)} мм, ${r.qty} шт., ${C.MAT[r.mat].short}`, f() { show3d(r.n); go('model'); } })), ...HARD.map(h => ({ g: 'Фурнитура', t: h[0], d: h[1] + ', ' + h[2], f() { go('spec'); const y = [...document.querySelectorAll('#thard tbody tr')].find(x => x.cells[0].textContent === h[0]); if (y) { y.scrollIntoView({ block: 'center' }); y.animate([{ background: '#ffb765aa' }, { background: '#ffb76500' }], 1800); } } }))]; } });
$('bFilm').onclick = () => { go('film'); Film.chap(curS); Film.play(true); };
const openPart = n => { curV = b.variants.findIndex(v => v.n === +n); $('q').value = ''; drawParts(); drawPart(); go('holes'); };
$('tabs').addEventListener('click', e => { const g = e.target.closest('[data-n]'); if (g) openPart(g.dataset.n); });
$('b3d').onclick = () => { show3d(b.variants[curV].n); go('model'); };

/* ---------- отверстия ---------- */
function drawParts() { const q = $('q').value.trim().toLowerCase(); const L = b.variants.map((v, i) => [v, i]).filter(([v]) => !q || (v.key + ' ' + v.name + ' ' + v.tag).toLowerCase().includes(q));
  $('plist').innerHTML = L.map(([v, i]) => `<button data-v="${i}" aria-pressed="${i === curV}"><b>${v.key}</b><span>${esc(v.name)}${v.tag ? ', ' + v.tag : ''}<small>${f1(v.L)} x ${f1(v.W)} мм, ${v.qty} шт.</small></span><i>${Store.has(kV(v)) ? 'готово' : v.holes.length ? v.holes.length + ' отв.' : '-'}</i></button>`).join('') || '<p class="mut">Ничего не найдено.</p>'; }
const SIDE = v => ({ u0: ['левый торец', 0], u1: ['правый торец', 1], v0: ['нижний торец', 2], v1: ['верхний торец', 3] });
const where = (v, h) => h.f ? (h.thru ? 'насквозь' : h.f === 1 ? 'лицо' : 'оборот') : (s => s[0] + (v.lab[s[1]] ? ` (${v.lab[s[1]]})` : ''))(SIDE(v)[h.side]);
const xy = (v, h) => [h.f === 2 ? C.r1(v.L - h.u) : h.u, h.v];
function groups(v) { const g = {}; v.holes.forEach(h => { const k = h.kind + (h.f || h.side); (g[k] = g[k] || { h, l: [] }).l.push(xy(v, h)); }); return Object.values(g).sort((a, c) => (a.h.f || 9) - (c.h.f || 9)); }
function drawPart() {
  const v = b.variants[curV], r = v.row, two = v.holes.some(h => h.f === 2);
  $('kDr').hidden = !v.holes.length && !v.cut.length; press('kDr', kV(v), 'Отметить: просверлено', 'Просверлено');
  $('partT').textContent = `№${v.key} ${v.name}${v.tag ? ', ' + v.tag : ''}`;
  $('partI').textContent = `${f1(v.L)} x ${f1(v.W)} x ${v.mat === 'H' ? 3 : 18} мм, ${v.qty} шт., ${C.MAT[v.mat].short}. ${v.holes.length ? pl(v.holes.length, 'отверстие', 'отверстия', 'отверстий') + ' в каждой' : 'Без сверления'}${v.cut.length ? `, ${v.cut.length} выреза ${C.r1(v.cut[0].w)} x ${C.r1(v.cut[0].h)} мм` : ''}.${r.note ? ' Примечание: ' + r.note + '.' : ''}`;
  $('draw').innerHTML = (two ? [1, 2] : [1]).map(f => { const d = Draw.part(v, f); return `<figure>${two ? `<figcaption>${f === 1 ? 'Лицо чертежа' : 'Оборот, деталь перевернута слева направо'}</figcaption>` : ''}<svg viewBox="0 0 ${d.box[0]} ${d.box[1]}" role="img" aria-label="Карта отверстий, ${f === 1 ? 'лицо' : 'оборот'}">${d.h}</svg></figure>`; }).join('');
  $('ptab').hidden = !v.holes.length; $('ptab').tBodies[0].innerHTML = groups(v).map(({ h, l }) => `<tr><td><span class="dot" style="background:${col(h.kind)}"></span>${C.KIND[h.kind].n}, ${l.length} шт.</td><td class="r">Ø${f1(h.d)} x ${h.thru ? 'насквозь' : f1(h.t)}</td><td>${esc(where(v, h))}</td><td>${l.map(p => `<span>${f1(p[0])} ; ${f1(p[1])}</span>`).join(' ')}</td></tr>`).join('');
}
$('kDr').onclick = () => { const k = kV(b.variants[curV]); Store.set(k, !Store.has(k)); };
$('q').oninput = drawParts; $('plist').onclick = e => { const x = e.target.closest('[data-v]'); if (x) { curV = +x.dataset.v; drawPart(); document.querySelectorAll('#plist button').forEach(q => q.setAttribute('aria-pressed', q === x)); if (innerWidth <= 760) $('partT').scrollIntoView({ block: 'start' }); } };

/* ---------- детализация ---------- */
function hardware() { const j = T.j, h = Object.fromEntries(T.holes.map(x => [x.k, x.qty])), up = (n, s) => Math.ceil(n * 1.08 / s) * s; return [
  ['Петля Blum CLIP top BLUMOTION 79B9550, 95°, для фальшпанели, вкладная', `${j.hinge} шт.`, 'Двери, по 5 на дверь, с доводчиком'],
  ['Планка Blum 173H7130, крестовая, подъем 3 мм', `${j.hinge} шт.`, 'На глухой фасад, 21,5 мм от края'],
  ['Направляющие Hettich KA 5632 Silent System 350 мм, арт. 9221467', '10 компл.', 'Ящики модулей, полное выдвижение, до 30 кг'],
  ['Направляющие HAFELE с доводкой 250 мм, 422.25.258', '1 компл.', 'Ящик тумбы, из исходной спецификации'],
  ['Ручка профильная LENTIS 1180/1200 черная матовая, REJS', '2 шт.', 'Двери, из исходной спецификации'],
  ['Конфирмат 7x50', `${j.conf} шт., купить ${up(j.conf, 50)}`, 'Ящики, модуль 2, каркас фальшпанели'],
  ['Эксцентриковая стяжка 15 мм со штоком 34 мм', `${j.mini} шт., купить ${up(j.mini, 10)}`, 'Полки, крышки, нижние царги, тумба'],
  ['Шкант 8x30', `${j.dow} шт., купить ${up(j.dow, 10)}`, 'Полки, крышки, тумба'],
  ['Саморез 4x30', `${j.screw} шт., купить ${up(j.screw, 50)}`, 'Фасады ящиков, боковины, планки фальшпанели'],
  ['Саморез 3,5x15', `${h.hs} шт.`, 'Чашки петель'], ['Саморез 3,5x17', `${h.hp} шт.`, 'Планки петель'],
  ['Евровинт 6x14', `${h.rc} шт.`, 'Направляющие к корпусу'], ['Саморез 4x14', `${h.rr + h.rb} шт.`, 'Задняя точка и ящичная часть направляющих'],
  ['Уголок стальной с саморезами 4x16', '20 шт., 80 саморезов', 'Фасады фальшпанели к каркасу, крышки модулей к глухим фасадам'],
  ['Скоба мебельная, ножка 14 мм', `около ${T.staples} шт., 1 упаковка`, 'Задняя стенка, шаг 100 мм'],
  ['Дюбель 8x60 с шурупом', `${j.anchor} шт.`, 'Царги, каркас фальшпанели и тумба к стене'],
  ['Опора 6 мм', '8 шт.', 'Под глухие фасады и стойки'], ['Монтажный клей', '2 тубы', 'Стеновая панель'], ['Штанга с двумя фланцами', '1 шт.', 'Ставит заказчик'] ]; }
const DEC = () => [
  ['Материалы.', 'Фасады Kronospan 1301 PE Ваниль, корпус и ящики SwissPan Антрацит PE, стеновая панель и тумба Kronospan K537 RW. У антрацита лист меньше, 2750 x 1830 мм, раскрой посчитан под него.'],
  ['Ширина.', `Ниша ${b.p.niche} мм, изделие ${b.W} мм: по 1 мм на сторону, чтобы крышка модуля 2 вошла между стенами.`],
  ['Петли.', 'На чертеже дверь стоит в одной плоскости с глухим фасадом, поэтому нужна петля для фальшпанели. Взял Blum 79B9550: чашка Ø35 x 13, центр 22,5 мм от края двери, зазор 3 мм. Размеры из каталога Blum 2022/2023, страницы 95 и 146.'],
  ['Направляющие.', 'Hettich KA 5632, 350 мм. Точки на корпусе 37, 133, 197 и 346,3 мм от переда, на ящике 37, 165 и 266,5 мм: по монтажной инструкции Hettich MS 10924. В серии нет длины 250, поэтому на тумбе осталась HAFELE из спецификации: ее точки размечают по самой направляющей.'],
  ['Фасады ящиков 525 мм вместо 532.', 'Петля выступает за глухой фасад на 23 мм и задевала бы фасад ящика. В 3D, раскрое и model.json размер одинаковый.'],
  ['Вырезы в боковинах ящиков.', 'По два выреза 75 x 80 мм на боковину, чтобы нижние петли встали прямо на глухой фасад.'],
  ['Задняя стенка.', 'ХДФ 3 мм на скобах, цвет в тон антрацита. В модулях 1 и 3 входит в зазор 10 мм за полками, в модуле 2 закрывает верхнюю секцию.'],
  ['Нижние царги.', 'Добавил две царги 536 x 100 мм: без них низ стоек с ящиками ничем не связан.'],
  ...(String(b.p.S[0]) === String(C.SH0) && String(b.p.S[1]) === String(C.SH0) ? [] : [['Полки переставлены.', `Низ полок от пола, мм. Слева: ${[1010, ...b.p.S[0]].join(', ')}. Справа: ${[1010, ...b.p.S[1]].join(', ')}. Отверстия в фасадах и стойках пересчитаны, полка не ближе 40 мм к центру петли.`]]),
  ['TIP-ON из спецификации не нужен.', 'Двери открываются за ручку, петли с доводчиком. TIP-ON работает с петлями без пружины.'] ];
const ASK = [
  ['Размеры ниши.', 'Перед заказом перемерьте нишу по месту и введите свои размеры на вкладке "Детализация".'],
  ['Пробная навеска.', 'Перед серией просверлите одну петлю и одну направляющую на обрезке: так проверяются зазор и вылет.'],
  ['Глубина ниши.', 'Нужно не меньше 1123 мм: корпус 1120 и стенка 3 мм.'],
  ['Верх фальшпанели.', 'Высота 597 мм зависит от потолка, перемерьте и введите свой размер.'],
  ['Ручка LENTIS.', 'Возможно, под профиль дверь надо сузить или профрезеровать. Нужен паспорт ручки.'],
  ['Кромка под новые декоры.', 'Артикулы кромки для 1301 Ваниль и SwissPan Антрацит я не нашел. Попросите поставщика подобрать ABS 23x2 и 22x0,4 в тон по образцу.'],
  ['Цвет ХДФ.', 'Белая стенка будет заметна за антрацитовыми полками. Спросите серую или черную ХДФ 3 мм.'],
  ['Размер для цеха.', 'В Excel есть готовый и пильный размер. Спросите, какой им нужен, иначе детали уйдут на 1-4 мм.'],
  ['Розетки.', 'Вырезы в панели режут на месте, в карту отверстий они не входят.'] ];
const li = a => a.map(x => `<li><b>${esc(x[0])}</b> ${esc(x[1])}</li>`).join('');
const HD = ['№', 'Деталь', 'Готовый, мм', 'Пильный, мм', 'Кол-во', 'Кромка по длине', 'Кромка по ширине', 'Примечание'];
function spec() {
  const nS = SH().length, nC = T.cuts.reduce((a, c) => a + c.cuts, 0), lC = T.cuts.reduce((a, c) => a + c.len, 0), eM = T.edges.reduce((a, e) => a + e.m, 0);
  $('nums').innerHTML = [[nS, 'листов'], [T.pcs, 'деталей'], [nC, `резов, ${nf(lC, 0)} м`], [nf(eM, 0), 'метров кромки'], [T.drilled, 'отверстий'], [T.cuts.reduce((a, c) => a + c.kg, 0).toFixed(0), 'кг деталей']].map(x => `<div><b>${x[0]}</b>${x[1]}</div>`).join('');
  $('cutsum').textContent = `${pl(nS, 'лист', 'листа', 'листов')}, ${pl(nC, 'рез', 'реза', 'резов')}, пропил 4 мм. Цифра в круге: номер реза.`;
  $('holesum').textContent = `${pl(T.drilled, 'отверстие', 'отверстия', 'отверстий')} и ${T.notches} выреза на ${T.pcs} деталях.`;
  const tr = a => `<tr>${a.map((x, i) => `<td${i ? ' class="r"' : ''}>${esc(x)}</td>`).join('')}</tr>`;
  $('mats').innerHTML = T.cuts.map(c => `<div><div class="pic m-${c.k}"></div><b>${esc(C.MAT[c.k].name)}</b><span class="mut">${C.MAT[c.k].use}</span><table>${[['Листов ' + C.MAT[c.k].L + ' x ' + C.MAT[c.k].W, c.sheets], ['Площадь деталей', nf(c.area) + ' м²'], ['Занято', Math.round(c.used * 100) + ' %'], ['Резов', `${c.cuts}, ${nf(c.len)} м`], ['Вес деталей', nf(c.kg, 0) + ' кг']].map(x => `<tr><td>${x[0]}</td><td>${x[1]}</td></tr>`).join('')}</table></div>`).join('');
  $('cutnote').textContent = 'Резы посчитаны по одному листу за проход, вместе с обрезкой края. Вес при плотности ДСП 680 и ХДФ 850 кг/м³.';
  $('tedge').tBodies[0].innerHTML = T.edges.map(e => tr([e.name, nf(e.m), e.buy])).join(''); $('thole').tBodies[0].innerHTML = T.holes.map(h => `<tr><td><span class="dot" style="background:${col(h.k)}"></span>${h.n}</td><td class="r">${f1(h.d)} x ${h.t ? f1(h.t) : 'насквозь'}</td><td class="r">${h.qty}</td></tr>`).join('') + `<tr><td>Вырез под петлю</td><td class="r">75 x 80</td><td class="r">${T.notches}</td></tr>`;
  $('thard').tBodies[0].innerHTML = HARD.map(h => `<tr>${h.map((x, i) => `<td data-l="${['Позиция', 'Нужно', 'Зачем'][i]}">${esc(x)}</td>`).join('')}</tr>`).join('');
  $('tabs').innerHTML = MK.map(k => `<h3>${esc(C.MAT[k].name)}</h3><table class="stack"><thead><tr>${HD.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${b.rows.filter(r => r.mat === k).map(r => { const e = r.e.map(x => C.EDGE[x].s); return `<tr data-n="${r.n}">${[r.n, r.name, `${f1(r.L)} x ${f1(r.W)}`, `${f1(r.cL)} x ${f1(r.cW)}`, r.qty, e[0] + ' / ' + e[1], e[2] + ' / ' + e[3], r.note].map((x, i) => `<td data-l="${HD[i]}"${i > 1 && i < 7 ? ' class="r"' : ''}>${esc(x)}</td>`).join('')}</tr>`; }).join('')}</tbody></table>`).join('');
  $('dec').innerHTML = li(DEC()); $('ask').innerHTML = li(ASK);
}

/* ---------- анимация ---------- */
const PH = [['Фильм', 3], ['Резка', 0], ['Сверление', 1], ['Сборка', 2]].filter(p => p[1] < 3 || Film.ready);
$('phases').innerHTML = PH.map(([p, i]) => `<button data-p="${i}">${p}</button>`).join(''); $('speeds').innerHTML = [1, 2, 4, 8].map(s => `<button data-x="${s}">x${s}</button>`).join('');
$('phases').onclick = e => { const p = e.target.dataset.p; if (p) { Film.chap(Film.chaps.findIndex(c => c.ph === +p)); } };
$('speeds').onclick = e => { const x = e.target.dataset.x; if (x) { Film.speed(+x); rate(); } };
const rate = () => document.querySelectorAll('#speeds button').forEach(q => q.setAttribute('aria-pressed', +q.dataset.x === Film.rate));
$('fStart').onclick = () => Film.play(true); $('toFilm').onclick = () => { const i = Film.chaps.findIndex(c => c.ph === 3); go('film'); if (i >= 0) Film.chap(i); Film.play(true); }; $('fFlat').onclick = e => { const on = e.currentTarget.getAttribute('aria-pressed') !== 'true'; e.currentTarget.setAttribute('aria-pressed', on); Film.flat(on); };
$('fSnd').onclick = async e => { const x = e.currentTarget, on = x.getAttribute('aria-pressed') !== 'true'; x.setAttribute('aria-pressed', on); x.setAttribute('aria-busy', on); try { await Film.sound(on); } catch (y) { x.setAttribute('aria-pressed', false); } x.removeAttribute('aria-busy'); };
if (!document.fullscreenEnabled) $('fFull').hidden = true; $('fFull').onclick = () => { if (document.fullscreenElement) document.exitFullscreen(); else $('p-film').querySelector('.work').requestFullscreen().catch(() => { $('fFull').hidden = true; }); };
addEventListener('keydown', e => { if ($('p-film').hidden || document.querySelector('dialog[open]') || e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|TEXTAREA|SELECT|BUTTON|A)$/.test(e.target.tagName)) return; if (e.code === 'Space') Film.play(!Film.playing); else if (e.code === 'ArrowRight') Film.step(1); else if (e.code === 'ArrowLeft') Film.step(-1); else if (e.code === 'KeyF') $('fFull').click(); else return; e.preventDefault(); });
$('fPlay').onclick = () => Film.play(!Film.playing); $('fPrev').onclick = () => Film.step(-1); $('fNext').onclick = () => Film.step(1);
$('fBar').oninput = e => { Film.play(false); const [a, z] = Film.range; Film.seek(a + e.target.value / 1000 * (z - a)); };
$('fsteps').onclick = e => { const y = e.target.closest('[data-k]'); if (y) { Store.set(y.dataset.k, !Store.has(y.dataset.k)); return; } const x = e.target.closest('[data-c]'); if (x) { Film.chap(+x.dataset.c); Film.play(true); } };
let stepPh = -1; Film.on(i => { const c = Film.chaps[i]; document.querySelectorAll('#phases button').forEach(q => q.setAttribute('aria-pressed', +q.dataset.p === c.ph)); if (stepPh !== c.ph) { stepPh = c.ph; steps(); rate(); } document.querySelectorAll('#fsteps [data-c]').forEach(q => { const on = +q.dataset.c === i; q.setAttribute('aria-pressed', on); if (on && innerWidth > 760) q.scrollIntoView({ block: 'nearest' }); }); });
function steps() { let k = 0; $('fsteps').innerHTML = Film.chaps.map((c, i) => { if (c.ph !== Math.max(0, stepPh)) return ''; if (c.ph === 3) return `<button data-c="${i}"><b>${++k}</b><span>${esc(c.t)}</span></button>`; const q = chapKey(i), on = Store.has(q); return `<div class="st"><button data-c="${i}"><b>${c.v ? c.v.key : ++k}</b><span>${esc(c.v ? c.t.replace(/^№\S+ /, '') : c.t)}</span></button><button class="ck" data-k="${q}" aria-pressed="${on}" aria-label="${esc(c.t)}: сделано"></button></div>`; }).join(''); const j = Film.chaps.findIndex((c, i) => Film.cur === i); document.querySelectorAll('#fsteps [data-c]').forEach(q => q.setAttribute('aria-pressed', +q.dataset.c === j)); }

/* ---------- закупка и смета ---------- */
let BUY = []; const V159968 = 'https://viyar.ua/ua/catalog/dsp_lam_kronospan_k537_rw_dub_barokko_ristretto_2800x2070kh18mm/';
function buyList() { // сколько купить: число после слова "купить", иначе первое число
  const unit = t => /компл/.test(t) ? 'компл.' : /упаков/.test(t) ? 'упак.' : /туб/.test(t) ? 'туб.' : 'шт.', qty = t => +(/купить (\d+)/.exec(t) || /(\d+) упаков/.exec(t) || /^(\d+)/.exec(t) || [0, 1])[1], c = T.cuts, sum = f => c.reduce((a, x) => a + f(x), 0), r0 = v => Math.ceil(v);
  return [...c.map(x => ({ id: 'mat-' + x.k, g: 'Плиты', n: C.MAT[x.k].name, w: `${C.MAT[x.k].L} x ${C.MAT[x.k].W} мм, ${C.MAT[x.k].use}`, q: x.sheets, u: 'лист', p: x.k === 'D' ? 4295.28 : 0, src: x.k === 'D' ? V159968 : '' })),
    ...T.edges.map(e => ({ id: 'edge-' + e.k, g: 'Кромка', n: e.name, w: 'с запасом 10 %', q: e.buy, u: 'м' })), ...HARD.map((h, i) => ({ id: 'hw-' + (i + 1), g: 'Фурнитура и крепеж', n: h[0], w: h[2], q: qty(h[1]), u: unit(h[1]) })),
    { id: 'job-cut', g: 'Работы, если заказываете в цехе', n: 'Распил', w: 'длина всех резов', q: r0(sum(x => x.len)), u: 'м' }, { id: 'job-edge', g: 'Работы, если заказываете в цехе', n: 'Поклейка кромки', w: 'по длине кромки на деталях', q: r0(T.edges.reduce((a, e) => a + e.m, 0)), u: 'м' }, { id: 'job-hole', g: 'Работы, если заказываете в цехе', n: 'Сверление', w: 'все отверстия по картам', q: T.drilled, u: 'отв.' }]; }
const pend = {}, price = x => x.id in pend ? pend[x.id] || 0 : Store.num('price-' + x.id, x.p || 0), mon = v => Math.round(v).toLocaleString('ru-RU').replace(/\s/g, ' ') + ' грн';
function buy() { let g = ''; BUY = buyList(); $('blist').innerHTML = BUY.map(x => `${x.g !== g ? `<h3>${g = x.g}</h3>` : ''}<div class="by" data-id="${x.id}">${/^job/.test(x.id) ? '<span></span>' : `<button class="ck" data-b="${x.id}" aria-label="${esc(x.n)}: куплено"></button>`}<div class="bn"><span>${esc(x.n)}</span><small>${esc(x.w)}${x.src ? `. Цена <a href="${x.src}" target="_blank" rel="noopener">Viyar</a> на 25.12.2026, замените своей` : ''}</small></div><b class="bq">${x.u === 'лист' ? pl(x.q, 'лист', 'листа', 'листов') : x.q + ' ' + x.u}</b><label>Цена за ${{ шт: 'штуку', компл: 'комплект', упак: 'упаковку', туб: 'тубу', м: 'метр', отв: 'отверстие', лист: 'лист' }[x.u.replace('.', '')]}<input data-pr="${x.id}" inputmode="decimal" autocomplete="off" placeholder="0"></label><span class="bs"></span></div>`).join(''); money(true); }
function money(all) { let sum = 0, no = 0, got = 0; const G = {}; for (const x of BUY) { const p = price(x), r = $('blist').querySelector(`[data-id="${x.id}"]`), i = r.querySelector('input'), c = r.querySelector('.ck'), on = Store.has('buy-' + x.id); if (p) { sum += p * x.q; G[x.g] = (G[x.g] || 0) + p * x.q; } else no++; if (on) got++; if (all || document.activeElement !== i) i.value = p ? String(p).replace('.', ',') : ''; r.querySelector('.bs').textContent = p ? mon(p * x.q) : ''; if (c) c.setAttribute('aria-pressed', on); r.classList.toggle('got', on); }
  $('bnums').innerHTML = `<div><b>${mon(sum)}</b>${no ? `пока без ${pl(no, 'позиции', 'позиций', 'позиций')}` : 'всего'}</div><div><b>${got}</b>из ${BUY.filter(x => !/^job/.test(x.id)).length} куплено</div>`; }
let prT = {}; $('blist').addEventListener('input', e => { const id = e.target.dataset.pr; if (!id) return; const v = parseFloat(e.target.value.replace(/\s/g, '').replace(',', '.')), ok = e.target.value.trim() === '' || v >= 0 && v < 1e6; e.target.setAttribute('aria-invalid', !ok); if (!ok) return; clearTimeout(prT[id]); pend[id] = e.target.value.trim() === '' ? null : v; prT[id] = setTimeout(() => { const p = pend[id]; delete pend[id]; Store.set('price-' + id, p); money(); }, 400); });
$('blist').addEventListener('click', e => { const k = e.target.dataset.b; if (k) Store.set('buy-' + k, !Store.has('buy-' + k)); });
const say2 = t => { $('msg2').textContent = t; };
$('bCopy').onclick = async () => { let g = ''; const t = BUY.filter(x => !/^job/.test(x.id) && !Store.has('buy-' + x.id)).map(x => `${x.g !== g ? `\n${g = x.g}\n` : ''}- ${x.n}: ${x.q} ${x.u}`).join('\n').trim(); try { await navigator.clipboard.writeText('Здравствуйте! Подскажите наличие и цену:\n\n' + t); say2('Список скопирован, без уже купленного.'); } catch (e) { say2('Браузер не разрешил скопировать.'); } };
$('bXl').onclick = async () => { say2('Готовлю Excel...'); await xls(); say2($('msg').textContent); };

/* ---------- вместимость ---------- */
function room() { const bx = c => b.parts.filter(q => q.code === c), sh = bx('sh').reduce((a, q) => a + q.box[5], 0) + bx('p2').reduce((a, q) => a + q.box[3], 0), bar = b.m.extra.find(e => e.k === 'bar').box[3], wall = bx('ds')[0].box[4], lit = bx('db').reduce((a, q) => a + q.box[3] * q.box[5] * (wall - 18), 0) / 1e6;
  $('capn').innerHTML = [[nf(sh / 1000), 'метров полок'], [nf(bar / 1000), 'метра штанги'], [Math.floor(bar / 40), 'вешалок'], [bx('db').length, 'ящиков'], [Math.round(lit), 'литров в ящиках']].map(x => `<div><b>${x[0]}</b>${x[1]}</div>`).join('');
  $('capt').textContent = `Вешалки посчитаны по 40 мм на вещь. Внутри ящика ${bx('db')[0].box[5]} x ${bx('db')[0].box[3]} мм, высота ${wall - 18} мм. Чтобы увидеть вещи внутри, нажмите "Вещи" в 3D.`; }

/* ---------- расчет ---------- */
function calc(p, first) {
  p = Object.assign({ S: b ? b.p.S : [C.SH0, C.SH0] }, p); b = C.build(p); sheets = {}; for (const k of MK) sheets[k] = nest(k); T = C.totals(b, sheets); HARD = hardware(); BUY = buyList();
  if (first) Scene.init(b, picked, groups2, tools); else Scene.set(b); card(null); groups2();
  drawSheet(); drawParts(); drawPart(); spec(); room(); buy(); Film.set(b, sheets); steps(); progress(); Album.set({ b, sheets, T, HARD, DEC: DEC(), ASK, groups, where, xy, link: k => Link.url({ part: k, p: b.p, d: DEF }), key: { cut: kS, drill: kV, step: kA } }); if (!first && !$('p-album').hidden) Album.show();
}
const DEF = C.build({}).p, PF = { pW: 'niche', pH: 'H', pP: 'P' }; let pt = 0;
for (const i in PF) $(i).addEventListener('input', () => { clearTimeout(pt); pt = setTimeout(() => { const p = {}; let bad = ''; for (const j in PF) { const e = $(j), v = +e.value; if (!v || v < +e.min || v > +e.max) bad = `${e.parentNode.firstChild.textContent.split(',')[0]}: от ${e.min} до ${e.max} мм`; p[PF[j]] = v; } $('perr').textContent = bad; if (!bad) { keep(); calc(p); for (const j in PF) Store.set('dim-' + PF[j], b.p[PF[j]] === C.build({}).p[PF[j]] ? null : b.p[PF[j]]); if (b.errs.length) $('perr').textContent = 'Для этих размеров отверстия не проходят проверку: ' + b.errs[0]; } }, 400); });

// полки хранятся строкой "1228,1446|1228,1446": слева и справа
const packS = S => S.map(l => l.join()).join('|'), readS = () => { const t = Store.get('shelves'), S = typeof t === 'string' ? t.split('|').map(l => l.split(',').map(Number)) : []; return S.length === 2 && S.every(l => C.SHELF.valid(l)) ? S : [C.SH0, C.SH0]; };
Scene.shelves(S => { keep(); Store.set('shelves', packS(S) === packS([C.SH0, C.SH0]) ? null : packS(S)); calc({ niche: b.p.niche, H: b.p.H, P: b.p.P, S }); });
$('pShelf').onclick = () => { go('model'); if (!Scene.is('shelf')) $('tools').querySelector('[data-t=shelf]').click(); };
$('pBack').onclick = () => { for (const i in PF) $(i).value = DEF[PF[i]]; $('pW').dispatchEvent(new Event('input', { bubbles: true })); };
// размеры из хранилища: проверяются теми же границами, что и поля
const inside = (i, v) => v >= +$(i).min && v <= +$(i).max, alike = (a, z) => Object.values(PF).every(k => a[k] === z[k]) && packS(a.S) === packS(z.S);
function own() { const p = {}; for (const i in PF) { const v = Store.num('dim-' + PF[i], DEF[PF[i]]); p[PF[i]] = inside(i, v) ? v : DEF[PF[i]]; } p.S = readS(); return p; }
function fromStore() { const p = guest ? Object.assign({}, guest) : own(), diff = !alike(p, b.p); banner(); if (diff && !Object.keys(PF).some(i => document.activeElement === $(i))) { for (const i in PF) $(i).value = p[PF[i]]; calc(p); } }
$('bTags').onchange = e => Store.set('view-tags', e.target.checked);
const tagsIn = () => { const t = $('bTags'), v = Store.has('view-tags'); if (t.checked !== v) { t.checked = v; t.dispatchEvent(new Event('change')); } };
Store.on(why => { if (why === 'remote') { fromStore(); tagsIn(); } if (why !== 'mode') { drawSheet(); drawParts(); press('kDr', kV(b.variants[curV]), 'Отметить: просверлено', 'Просверлено'); steps(); money(); } progress(); });

/* ---------- ссылка на проект и карточка детали ---------- */
// guest: размеры из чужой ссылки. Свои сохраненные размеры при этом не меняются, пока пользователь не нажмет "Сохранить у себя"
const about = p => { const t = [p.niche !== DEF.niche ? `ниша ${f1(p.niche)} мм` : '', p.H !== DEF.H ? `верх фальшпанели ${f1(p.H)} мм` : '', p.P !== DEF.P ? `левая панель ${f1(p.P)} мм` : '', packS(p.S) !== packS(DEF.S) ? 'полки переставлены' : ''].filter(Boolean); return t.length ? t.join(', ') : 'исходные размеры'; };
function banner() { $('guest').classList.remove('bad'); if (guest && alike(guest, own())) { guest = null; tab(null); } $('guest').hidden = !guest; if (guest) $('guest').firstChild.textContent = `Открыт вариант из ссылки: ${about(guest)}. Ваш проект: ${about(own())}.`; }
function tab(v) { try { if (v) sessionStorage.setItem('garderob-guest', JSON.stringify(v)); else sessionStorage.removeItem('garderob-guest'); } catch (e) {} }
const good = p => p && Object.keys(PF).every(i => typeof p[PF[i]] === 'number' && inside(i, p[PF[i]])) && Array.isArray(p.S) && p.S.length === 2 && p.S.every(l => C.SHELF.valid(l));
function keep() { if (!guest) return; const g = guest; guest = null; tab(null); for (const i in PF) Store.set('dim-' + PF[i], g[PF[i]] === DEF[PF[i]] ? null : g[PF[i]]); Store.set('shelves', packS(g.S) === packS(DEF.S) ? null : packS(g.S)); banner(); }
$('gKeep').onclick = keep; $('gBack').onclick = () => { guest = null; tab(null); fromStore(); };
/* Переход по ссылке: сначала размеры, потом место. Адрес заменяется обычным, чтобы повторное сканирование сработало */
function follow(k) {
  let p = k.p && !k.bad ? Object.assign({}, k.p, { S: k.p.S || DEF.S }) : null; if (!p && !k.bad) p = Object.assign({}, DEF); const bad = k.bad || !good(p); if (bad) p = null;
  if (p) { guest = p; tab(p); fromStore(); }
  const w = {}; for (const m in k.tint) { const c = k.tint[m], q = TRY.find(x => x[1] === '#' + c); if (c === 'oak') { const i = new Image(); i.onload = () => { Scene.wear({ [m]: { img: i, name: 'дуб K537', oak: 1 } }); if (!sel) trio(); }; i.src = TEX.D; } else w[m] = { color: '#' + c, name: q ? q[0].toLowerCase() : 'из ссылки' }; } if (Object.keys(w).length) { Scene.wear(w); trio(); }
  const v = k.part && !bad ? b.variants.find(v => v.key === k.part) || b.variants.find(v => v.n === parseInt(k.part)) : null, t = v ? 'holes' : TABS.includes(k.tab) ? k.tab : 'model';
  if (v) { curV = b.variants.indexOf(v); drawParts(); drawPart(); } if (t === 'cut' && k.n) { curS = k.n - 1; hot = 0; drawSheet(); } if (t === 'film' && k.n && Film.chaps[k.n - 1]) Film.chap(k.n - 1);
  history.replaceState(null, '', '#' + t); route(); if (t === 'album' && k.n) Album.to(k.n);
  const no = bad ? 'Ссылка повреждена, поэтому открыт ваш проект.' : k.part && !v ? `Детали №${k.part} в этом проекте нет.` : ''; if (no) { $('guest').hidden = false; $('guest').firstChild.textContent = no; $('guest').classList.add('bad'); }
  if (v) sheetOf(v); }
const paintCode = () => { const o = {}; for (const k of ['F', 'B', 'D']) { const t = Scene.tint(k); if (t && t.oak) o[k] = 'oak'; else if (t && /^#[0-9a-f]{6}$/i.test(t.color || '')) o[k] = t.color.slice(1).toLowerCase(); } return o; };
function place() { const t = TABS.find(x => !$('p-' + x).hidden), N = { model: '3D-модель', film: 'анимация', spec: 'детализация', buy: 'закупка' };
  if ($('pc').open || t === 'holes' || t === 'model' && sel) { const v = $('pc').open || t === 'holes' ? b.variants[curV] : b.variants.find(v => v.n === sel); return [{ part: v.key }, `карточка детали №${v.key}, ${v.name}`]; }
  if (t === 'cut') { const q = SH()[curS]; return [{ tab: t, n: curS + 1 }, `раскрой, ${C.MAT[q.k].short}, лист ${q.i + 1}`]; } if (t === 'album') return [{ tab: t }, 'альбом чертежей']; return [{ tab: t }, N[t]]; }
function share() { const [o, n] = place(), tint = paintCode(), u = Link.url(Object.assign({ p: b.p, d: DEF, tint: o.part ? {} : tint }, o)); $('lkI').textContent = `Наведите камеру телефона на код. Откроется ${n}. ${about(b.p)[0].toUpperCase() + about(b.p).slice(1)}${!o.part && Object.keys(tint).length ? ', с примеркой цвета' : ''}.`;
  $('lkQ').innerHTML = Link.svg(u, 3, 'M'); $('lkU').value = u; $('lkC').textContent = 'Скопировать ссылку'; $('lkS').hidden = !Link.saved; $('lkG').hidden = !navigator.share; $('lk').showModal(); }
$('bLink').onclick = share; $('lkX').onclick = () => $('lk').close(); $('lk').onclick = e => { if (e.target === $('lk')) $('lk').close(); }; $('lkU').onfocus = e => e.target.select(); Link.onSave(() => { $('lkS').hidden = false; });
$('lkC').onclick = async () => { try { await navigator.clipboard.writeText($('lkU').value); $('lkC').textContent = 'Скопировано'; } catch (e) { $('lkU').focus(); $('lkU').select(); $('lkC').textContent = 'Нажмите Ctrl C'; } };
$('lkG').onclick = () => navigator.share({ title: 'Гардероб в нишу', url: $('lkU').value }).catch(() => {});
let shotN = 0; const stepOf = r => Film.STEPS.findIndex(s => s.add && s.add[r.code]);
async function sheetOf(v) { const r = v.row, e = r.e.map(x => C.EDGE[x].s), on = SH().filter(q => q.s.put.some(p => p.n === r.n)), st = stepOf(r), two = v.holes.some(h => h.f === 2), my = ++shotN;
  $('pcN').textContent = v.key; $('pcT').textContent = r.name; $('pcQ').textContent = [v.tag, `${v.qty} шт.`].filter(Boolean).join(', '); $('pcS').textContent = `${f1(v.L)} x ${f1(v.W)} x ${v.mat === 'H' ? 3 : 18} мм`;
  $('pcD').innerHTML = [['Материал', `<i class="sw m-${v.mat}"></i>${esc(C.MAT[v.mat].short)}, ${on.length > 1 ? 'листы' : 'лист'} ${on.map(q => q.i + 1).join(', ')}`], ['Кромка', v.E.some(Boolean) ? `длина ${esc(e[0])} / ${esc(e[1])}, ширина ${esc(e[2])} / ${esc(e[3])}` : 'нет'], ['Вес', nf(v.L * v.W * (v.mat === 'H' ? 3 * 850 : 18 * 680) / 1e9) + ' кг'], ['Сборка', st < 0 ? 'в шагах не указана' : `шаг ${st + 1}. ${esc(Film.STEPS[st].t)}`], r.note ? ['Заметка', esc(r.note)] : null].filter(Boolean).map(x => `<dt>${x[0]}</dt><dd>${x[1]}</dd>`).join('');
  $('pcM').innerHTML = v.holes.length || v.cut.length ? (two ? [1, 2] : [1]).map(f => { const d = Draw.part(v, f); return `<figure>${two ? `<figcaption>${f === 1 ? 'Лицо' : 'Оборот'}</figcaption>` : ''}<svg viewBox="0 0 ${d.box[0]} ${d.box[1]}" role="img" aria-label="Карта отверстий, ${f === 1 ? 'лицо' : 'оборот'}">${d.h}</svg></figure>`; }).join('') : '';
  $('pcA').hidden = st < 0; $('pcK').hidden = !v.holes.length && !v.cut.length; press('pcK', kV(v), 'Отметить: просверлено', 'Просверлено'); $('pcI').innerHTML = ''; $('pcI').hidden = !Scene.on; if (!$('pc').open) $('pc').showModal(); $('pc').scrollTop = 0;
  if (!Scene.on) return; await Mats.ready(); await new Promise(y => setTimeout(y, 60)); if (my !== shotN || !$('pc').open) return; const low = ['panel', 'tumba'].includes(b.parts.find(q => q.id === v.ids[0]).layer), u = Scene.shot('front', 960, 600, { pick: v.ids, n: 28, cam: low ? [2900, 1900, 4300] : [2250, 1850, 4350], at: low ? [450, 1150, 700] : [826, 1330, 0] }); if (u) $('pcI').innerHTML = `<img src="${u}" alt="Где деталь стоит в шкафу">`; }
$('pcX').onclick = () => $('pc').close(); $('pc').onclick = e => { if (e.target === $('pc')) $('pc').close(); }; $('pcH').onclick = () => { $('pc').close(); go('holes'); }; $('pc3').onclick = () => { const v = b.variants[curV]; $('pc').close(); show3d(v.n); go('model'); };
$('pcA').onclick = () => { const i = stepOf(b.variants[curV].row), c = Film.chaps.findIndex(c => c.ph === 2 && c.i === i); $('pc').close(); go('film'); if (c >= 0) { Film.chap(c); Film.play(true); } }; $('pcC').onclick = () => { hot = b.variants[curV].n; curS = Math.max(0, SH().findIndex(q => q.s.put.some(p => p.n === hot))); $('pc').close(); drawSheet(); go('cut'); };
$('pcK').onclick = () => { const k = kV(b.variants[curV]); Store.set(k, !Store.has(k)); press('pcK', k, 'Отметить: просверлено', 'Просверлено'); };

/* ---------- выгрузка ---------- */
const say = t => { $('msg').textContent = t; };
async function save(filename, data) { let d = null; if (window.claude && claude.use) d = await claude.use('downloads');
  if (d) { try { await d.save({ filename, data }); say('Файл сохранен: ' + filename); } catch (e) { say(e && e.code === 'declined' ? 'Сохранение отменено.' : 'Здесь файл не сохраняется. Нажмите "Скопировать список".'); } return; }
  if (window.claude) { say('Здесь файл не сохраняется. Нажмите "Скопировать список".'); return; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([data])); a.download = filename; a.click(); say('Файл сохранен: ' + filename); }
const HEAD = ['№', 'Материал', 'Деталь', 'Длина готовая', 'Ширина готовая', 'Кол-во', 'Кромка Д1', 'Кромка Д2', 'Кромка Ш1', 'Кромка Ш2', 'Длина пильная', 'Ширина пильная', 'Текстура', 'Примечание'];
const table = () => [HEAD, ...MK.flatMap(k => b.rows.filter(r => r.mat === k).map(r => [r.n, C.MAT[k].name, r.name, r.L, r.W, r.qty, ...r.e.map(e => C.EDGE[e].name), r.cL, r.cW, C.MAT[k].grain ? 'вдоль длины, не вращать' : 'можно вращать', r.note]))];
const lib = u => new Promise((y, n) => { const s = document.createElement('script'); s.src = u; s.onload = y; s.onerror = n; document.head.append(s); });
function book() { const wb = XLSX.utils.book_new(), ad = (n, a, w) => { const s = XLSX.utils.aoa_to_sheet(a); s['!cols'] = w.map(x => ({ wch: x })); XLSX.utils.book_append_sheet(wb, s, n); }, L = SH(), nm = q => `${C.MAT[q.k].short}, лист ${q.i + 1}`;
  ad('Детали', table(), [4, 46, 38, 14, 14, 8, 30, 30, 30, 30, 14, 14, 22, 60]);
  ad('Отверстия', [['Карта', 'Деталь', 'Исполнение', 'Деталей', 'Отверстие', 'Диаметр', 'Глубина', 'Где', 'X', 'Y'], ...b.variants.flatMap(v => v.holes.map(h => [v.key, v.name, v.tag, v.qty, C.KIND[h.kind].n, h.d, h.thru ? 'насквозь' : h.t, where(v, h), ...xy(v, h)]))], [7, 38, 18, 9, 26, 9, 10, 30, 9, 9]);
  ad('Раскрой', [['Лист', '№', 'Деталь', 'X', 'Y', 'По длине листа', 'По ширине листа'], ...L.flatMap(q => q.s.put.map(a => [nm(q), a.n, b.rows[a.n - 1].name, C.r1(a.x), C.r1(a.y), C.r1(a.w), C.r1(a.h)]))], [22, 5, 38, 9, 9, 16, 16]);
  ad('Порядок резов', [['Лист', 'Рез', 'Направление', 'Начало X', 'Начало Y', 'Длина'], ...L.flatMap(q => q.s.cuts.map((c, i) => [nm(q), i + 1, (c.v ? 'поперек' : 'вдоль') + (c.trim ? ', обрезка края' : ''), C.r1(c.x), C.r1(c.y), C.r1(c.len)]))], [22, 6, 26, 10, 10, 10]);
  ad('Материалы', [['Материал', 'Листов', 'Детали, м2', 'Резов', 'Длина резов, м', 'Вес, кг'], ...T.cuts.map(c => [C.MAT[c.k].name, c.sheets, C.r1(c.area), c.cuts, C.r1(c.len), Math.round(c.kg)]), [], ['Кромка', 'На детали, м', 'С запасом 10 %, м'], ...T.edges.map(e => [e.name, e.m, e.buy]), [], ['Отверстия', 'Диаметр', 'Глубина', 'Кол-во'], ...T.holes.map(h => [h.n, h.d, h.t || 'насквозь', h.qty])], [58, 14, 18, 10, 16, 10]);
  ad('Смета', [['Раздел', 'Позиция', 'Кол-во', 'Ед.', 'Цена, грн', 'Сумма, грн', 'Куплено'], ...BUY.map((x, i) => [x.g, x.n, x.q, x.u, price(x) || '', { t: 'n', f: `C${i + 2}*E${i + 2}`, v: x.q * price(x) }, Store.has('buy-' + x.id) ? 'да' : '']), ['', 'Итого', '', '', '', { t: 'n', f: `SUM(F2:F${BUY.length + 1})`, v: BUY.reduce((a, x) => a + x.q * price(x), 0) }, '']], [30, 62, 9, 8, 12, 14, 10]);
  ad('Фурнитура', [['Позиция', 'Нужно', 'Зачем'], ...HARD], [70, 28, 56]); ad('Проверить', [['Вопрос', 'Пояснение'], ...DEC(), ...ASK], [40, 140]); return wb; }
const xls = $('xl').onclick = async () => { say('Готовлю Excel...'); try { if (!window.XLSX) await lib(window.claude ? 'https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js' : 'vendor/xlsx.full.min.js'); } catch (e) { say('Не загрузилась библиотека Excel. Скачайте CSV.'); return; } await save('garderob-detalizaciya.xlsx', new Blob([XLSX.write(book(), { type: 'array', bookType: 'xlsx' })])); };
$('csv').onclick = () => save('garderob-detali.csv', '\ufeff' + table().map(r => r.map(c => '"' + (typeof c === 'number' ? f1(c) : String(c).replace(/"/g, '""')) + '"').join(';')).join('\r\n'));
$('mj').onclick = () => { const J = C.json(b); save('model.json', '{"units":"mm","parts":[\n' + J.parts.map(q => JSON.stringify(q)).join(',\n') + '\n]}\n'); };
$('cnc').onclick = async () => { say('Готовлю DXF...'); await save('garderob-dxf.zip', new Blob([Out.zip(Out.cnc(b, sheets))])); };
// рисунок дуба для 3D-модели нужен в JPEG
const oak = () => new Promise((y, n) => { const i = new Image(); i.onload = () => { const c = document.createElement('canvas'); c.width = c.height = 1024; c.getContext('2d').drawImage(i, 0, 0, 1024, 1024); c.toBlob(async q => q ? y(new Uint8Array(await q.arrayBuffer())) : n(), 'image/jpeg', .86); }; i.onerror = n; i.src = TEX.D; });
const model3 = async all => { const t = {}, j = await oak(); for (const k of ['F', 'B', 'D']) { const q = Scene.tint(k); if (q && q.color) t[k] = q.color; } return [['garderob.usdz', Out.usdz(b, j, { all, tint: t })], ['garderob.glb', Out.glb(b, j, { all, tint: t })]]; };
$('m3d').onclick = () => $('ar').showModal(); $('arX').onclick = () => $('ar').close(); $('ar').onclick = e => { if (e.target === $('ar')) $('ar').close(); };
$('arGo').onclick = async () => { $('arM').textContent = 'Готовлю модель...'; try { await save('garderob-3d.zip', new Blob([Out.zip(await model3($('arAll').checked))])); $('arM').textContent = $('msg').textContent.replace(' Нажмите "Скопировать список".', ''); } catch (e) { $('arM').textContent = 'Модель не собралась. Обновите страницу и попробуйте еще раз.'; } };
$('copy').onclick = async () => { const t = MK.map(k => C.MAT[k].name + '\n' + b.rows.filter(r => r.mat === k).map(r => `${r.n}. ${r.name}: ${f1(r.L)}x${f1(r.W)} - ${r.qty} шт.`).join('\n')).join('\n\n') + '\n\nРазмеры готовые, с кромкой.'; try { await navigator.clipboard.writeText(t); say('Список скопирован.'); } catch (e) { say('Браузер не разрешил скопировать.'); } };
window.__book = book; window.__m3 = model3;
calc({}, true); try { const g = JSON.parse(sessionStorage.getItem('garderob-guest')); if (good(g)) guest = g; } catch (e) {} if (guest) fromStore(); Store.start().then(() => { if (Store.mode === 'local') { tagsIn(); fromStore(); drawSheet(); drawParts(); drawPart(); steps(); money(true); progress(); } }); route();
}
