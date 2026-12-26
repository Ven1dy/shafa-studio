/* Адрес: сборка и разбор ссылки */
import { Store } from '../store/index.js';

/* ---------- адрес ---------- */
const HOME = 'https://ven1dy.github.io/shafa-studio/';

export const web = !window.claude && location.protocol === 'https:' && location.hostname.endsWith('.github.io');
const base = web ? location.origin + location.pathname.replace(/index\.html$/, '') : HOME;
const RU = 'абвгд';
const LA = 'abcde';
export const code = k => k.replace(/[а-д]/, c => LA[RU.indexOf(c)]);
export const key = k => k.replace(/[a-e]/, c => RU[LA.indexOf(c)]);
const same = (a, b) => String(a) === String(b);

/* Состав шкафа: ящики слева и справа, перегородки, двери */
const mix = p => (p && p.drawers ? [...p.drawers, p.walls, p.doors].join('.') : '');

/* o.j - код проекта. У первого проекта он в адрес не пишется: ссылка без кода означает первый проект. o: { part, tab, n, p: размеры, состав и декоры плит M, d: исходные размеры, tint }. Исходные размеры в адрес не пишутся: ссылка без них всегда означает исходный проект */
export function url(o) {
  const r = [],
    { p, d } = o;
  if (o.part) r.push(code(o.part));
  else if (o.tab) r.push('v=' + o.tab);
  if (o.n) r.push('n=' + o.n);
  if (o.j && o.j !== Store.first) r.push('j=' + o.j);
  const std = p && same(p.S[0], d.S[0]) && same(p.S[1], d.S[1]);
  if (p && !(std && p.niche === d.niche && p.H === d.H && p.P === d.P))
    r.push(
      'c=' +
        [p.niche, p.H, p.P, ...(std ? [] : same(p.S[0], p.S[1]) ? [p.S[0].join('_')] : p.S.map(l => l.join('_')))].join(
          '-',
        ),
    );
  if (mix(p) !== mix(d)) r.push('k=' + mix(p));
  if (p && p.M) r.push('m=' + p.M);
  const t = Object.entries(o.tint || {}).map(([k, v]) => k + '.' + v);
  if (t.length) r.push('t=' + t.join('-'));
  return base + (r.length ? '#' + r.join('&') : '');
}

export function parse(hash) {
  const h = hash.replace(/^#/, '');
  if (!/^\d+[a-e]?(&|$)|^[vcntmkj]=/.test(h)) return null;
  const o = { tint: {} };
  for (const s of h.split('&')) {
    let m;
    if (/^\d+[a-e]?$/.test(s)) o.part = key(s);
    else if ((m = /^v=([a-z]+)$/.exec(s))) o.tab = m[1];
    else if ((m = /^n=(\d{1,4})$/.exec(s))) o.n = +m[1];
    else if (/^j=/.test(s)) {
      // без признака ошибки ссылка с неверным кодом открыла бы первый проект
      if (Store.isId(s.slice(2))) o.j = s.slice(2);
      else o.bad = true;
    } else if (/^m=/.test(s)) {
      if (/^m=[FBD]\.[a-z0-9]+(-[FBD]\.[a-z0-9]+)*$/.test(s)) o.m = s.slice(2);
      else o.bad = true;
    } else if (/^c=/.test(s)) {
      const q = s.slice(2).split('-'),
        l = q.slice(3).map(x => (x === '' ? [] : x.split('_').map(Number)));
      if (q.length < 3 || q.length > 5 || q.slice(0, 3).some(x => !(+x > 0)) || l.some(x => x.some(y => !(y > 0))))
        o.bad = true;
      else o.p = { niche: +q[0], H: +q[1], P: +q[2], S: l.length ? [l[0], l[1] || l[0].slice()] : null };
    } else if (/^k=/.test(s)) {
      const q = /^k=(\d)\.(\d)\.(\d)\.(\d)$/.exec(s);
      if (q) o.mix = { drawers: [+q[1], +q[2]], walls: +q[3], doors: +q[4] };
      else o.bad = true;
    } else if (/^t=/.test(s))
      s.slice(2)
        .split('-')
        .forEach(x => {
          const m = /^([FBD])\.(oak|[0-9a-f]{6})$/.exec(x);
          if (m) o.tint[m[1]] = m[2];
        });
  }
  return o;
}
