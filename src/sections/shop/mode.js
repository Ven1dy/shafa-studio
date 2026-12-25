/* Режим цеха: экран текущего реза */
import { WC } from '../../core/calc/index.js';
import { fill, ink } from '../../view/draw/colors.js';
import { $ } from '../../base/lib/dom.js';
import { f1, esc } from '../../base/lib/format.js';
import { state } from './state.js';
import { Store } from '../../base/store/index.js';

export const key = () => 'saw-' + state.H.key(state.L[state.cur]).slice(4);
export const D = () => $('shop');

export const save = () => {
  Store.set(key(), state.n || null);
  const k = state.H.key(state.L[state.cur]),
    all = state.L[state.cur].s.cuts.length;
  if (state.n >= all && !Store.has(k)) Store.set(k, true);
  if (state.n < all && Store.has(k)) Store.set(k, false);
};

const word = c => (c.trim ? 'Обрезка края' : c.v ? 'Поперек листа' : 'Вдоль листа');

export function tell() {
  if (!state.voice || !window.speechSynthesis) return;
  const c = state.L[state.cur].s.cuts[state.n],
    p = state.P[state.n];
  speechSynthesis.cancel();
  const f = state.n ? state.P[state.n - 1].free.map(q => q.n) : [],
    t = `${f.length ? 'Отложить номер ' + f.join(', ') + '. ' : ''}${c ? `Рез ${state.n + 1}. ${word(c)}. ${c.trim ? 'Снять' : 'Упор'} ${f1(p.size)} миллиметров.` : 'Лист раскроен.'}`,
    u = new SpeechSynthesisUtterance(t);
  u.lang = 'ru-RU';
  u.rate = 0.95;
  speechSynthesis.speak(u);
}

/* Пункты списка деталей q: одинаковые номера одной строкой с количеством */
function partItems(q) {
  const g = {};
  q.forEach(x => (g[x.n] = (g[x.n] || 0) + 1));
  return Object.keys(g)
    .map(x => {
      const r = state.H.rows()[x - 1];
      return `<li><b>№${x}</b> ${esc(r.name)}, ${f1(r.cL)} x ${f1(r.cW)}${g[x] > 1 ? `, ${g[x]} шт.` : ''}</li>`;
    })
    .join('');
}

/* Деталь q на листе материала k: отделенная закрашена, в текущей заготовке p обведена цветом материала */
function partMark(q, k, p) {
  const on = q.done <= state.n,
    v = q.h > q.w,
    t = '№' + q.n,
    a = Math.min(q.w, q.h),
    fs = Math.min(120, a * 0.62, Math.max(q.w, q.h) / (t.length * 0.62)),
    cx = q.x + q.w / 2,
    cy = q.y + q.h / 2,
    inR = p && q.x > p.r.x - 1 && q.y > p.r.y - 1 && q.x + q.w < p.r.x + p.r.w + 1 && q.y + q.h < p.r.y + p.r.h + 1;
  return `<rect x="${q.x}" y="${q.y}" width="${q.w}" height="${q.h}" fill="${on ? '#4c9a69' : 'none'}" stroke="${on ? '#1b1c1d' : inR ? ink(k) : '#85888c'}" stroke-width="${on ? 6 : 3}" ${on ? '' : 'stroke-dasharray="16 12" opacity=".75"'}/><text x="${cx}" y="${cy}" font-size="${fs}" fill="${on ? '#fff' : inR ? ink(k) : '#a5a8ac'}" text-anchor="middle" dominant-baseline="central"${v ? ` transform="rotate(-90 ${cx} ${cy})"` : ''}>${t}</text>`;
}

/* Рез c в заготовке p: рамка заготовки, полоса до упора и линия реза */
function cutMark(c, p) {
  const r = p.r,
    x2 = c.x + (c.v ? 0 : c.len),
    y2 = c.y + (c.v ? c.len : 0);
  let h = `<rect x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}" fill="none" stroke="#ffb765" stroke-width="10"/>`;
  if (!c.trim)
    h += c.v
      ? `<rect x="${r.x}" y="${r.y}" width="${p.size}" height="${r.h}" fill="#ffb765" opacity=".34"/>`
      : `<rect x="${r.x}" y="${r.y}" width="${r.w}" height="${p.size}" fill="#ffb765" opacity=".34"/>`;
  return h + `<path class="cutln" pathLength="1" d="M${c.x} ${c.y}L${x2} ${y2}" stroke="#ff3b30" stroke-width="22"/>`;
}

/* Содержимое рисунка листа: лист, текущая заготовка, детали и рез */
function sheetMarks(k, s, c, p) {
  const m = WC.MAT[k];
  let h = `<rect width="${m.L}" height="${m.W}" fill="#3a3c3f"/>`;
  if (p) h += `<rect x="${p.r.x}" y="${p.r.y}" width="${p.r.w}" height="${p.r.h}" fill="${fill(k)}"/>`;
  s.put.forEach(q => (h += partMark(q, k, p)));
  if (c && p) h += cutMark(c, p);
  return h;
}

export function draw() {
  const { k, i, s } = state.L[state.cur],
    m = WC.MAT[k],
    c = s.cuts[state.n],
    p = state.P[state.n],
    all = s.cuts.length,
    last = state.n ? state.P[state.n - 1].free : [];
  $('shSvg').innerHTML =
    `<svg viewBox="-20 -20 ${m.L + 40} ${m.W + 40}" role="img" aria-label="Лист и текущий рез">${sheetMarks(k, s, c, p)}</svg>`;
  $('shT').textContent = `${m.short}, лист ${i + 1} из ${state.L.filter(q => q.k === k).length}`;
  $('shP').max = all;
  $('shP').value = state.n;
  $('shN').textContent = c ? `Рез ${state.n + 1} из ${all}` : 'Лист раскроен';
  $('shW').textContent = c ? word(c) : `Деталей ${s.put.length}`;
  $('shB').innerHTML = c ? `${f1(p.size)}<small>мм</small>` : '';
  $('shI').textContent = c
    ? c.trim
      ? `Снять ${f1(p.size)} мм по кромке листа, длина реза ${Math.round(c.len)} мм`
      : `Упор на ${f1(p.size)} мм от ${c.v ? 'левого' : 'верхнего'} края заготовки ${f1(p.r.w)} x ${f1(p.r.h)}, длина реза ${Math.round(c.v ? p.r.h : p.r.w)} мм`
    : state.cur < state.L.length - 1
      ? 'Можно ставить следующий лист.'
      : 'Это был последний лист.';
  $('shF').innerHTML = last.length
    ? `<b>${c ? 'Готово после прошлого реза, отложить и наклеить бирку:' : 'Последние детали:'}</b><ul>${partItems(last)}</ul>`
    : '';
  $('shBack').disabled = !state.n;
  $('shGo').textContent = c ? 'Рез сделан' : state.cur < state.L.length - 1 ? 'Следующий лист' : 'Закрыть';
}
