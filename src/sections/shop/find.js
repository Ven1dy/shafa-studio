/* Поиск по порталу */
import { $ } from '../../base/lib/dom.js';
import { esc } from '../../base/lib/format.js';
import { state } from './state.js';

/* ---------- поиск ---------- */
let items = [];

let hit = [];
let at = 0;

const norm = s =>
  s
    .toLowerCase()
    .replace(/\u0451/g, '\u0435')
    .replace(/[xх*]/g, 'x');

function show() {
  const q = norm($('fq').value).split(/\s+/).filter(Boolean);
  hit = items.filter(x => q.every(w => x.s.includes(w)));
  if (q.length)
    hit = hit
      .map((x, i) => [
        x,
        i,
        norm(x.t).startsWith(q[0]) || x.n === q[0].replace('№', '') ? 0 : norm(x.t).includes(q[0]) ? 1 : 2,
      ])
      .sort((a, b) => a[2] - b[2] || a[1] - b[1])
      .map(x => x[0]);
  hit = hit.slice(0, 40);
  at = 0;
  let g = '';
  $('fl').innerHTML =
    hit
      .map(
        (x, i) =>
          `${x.g !== g && !q.length ? `<h3>${(g = x.g)}</h3>` : ''}<button role="option" id="fo${i}" data-i="${i}" aria-selected="${!i}"><b>${x.n ? '№' + x.n : ''}</b><span>${esc(x.t)}<small>${esc(x.d || '')}</small></span><i>${x.g}</i></button>`,
      )
      .join('') || '<p class="mut">Ничего не найдено. Можно искать по номеру, названию или размеру.</p>';
  $('fq').setAttribute('aria-activedescendant', 'fo0');
}

const mark = d => {
  if (!hit.length) return;
  at = (at + d + hit.length) % hit.length;
  document.querySelectorAll('#fl button').forEach((x, i) => {
    x.setAttribute('aria-selected', i === at);
    if (i === at) x.scrollIntoView({ block: 'nearest' });
  });
  $('fq').setAttribute('aria-activedescendant', 'fo' + at);
};

const run = i => {
  const x = hit[i];
  if (!x) return;
  $('find').close();
  x.f();
};

function find() {
  if (['shop', 'help', 'bs', 'drill', 'st10'].some(id => $(id).open)) return;
  items = state.H.search().map(x =>
    Object.assign(x, { s: norm([x.n ? '№' + x.n : '', x.n || '', x.t, x.d || '', x.g].join(' ')) }),
  );
  $('fq').value = '';
  show();
  if (!$('find').open) $('find').showModal();
  $('fq').focus();
}

export function initFind() {
  $('fq').oninput = show;
  $('fq').addEventListener('keydown', e => {
    if (e.key === 'ArrowDown') mark(1);
    else if (e.key === 'ArrowUp') mark(-1);
    else if (e.key === 'Enter') run(at);
    else return;
    e.preventDefault();
  });
  $('fl').onclick = e => {
    const x = e.target.closest('[data-i]');
    if (x) run(+x.dataset.i);
  };
  $('bFind').onclick = find;
  $('find').onclick = e => {
    if (e.target === $('find')) $('find').close();
  };
  addEventListener('keydown', e => {
    if ((e.ctrlKey || e.metaKey) && e.code === 'KeyK') {
      e.preventDefault();
      $('find').open ? $('find').close() : find();
    }
  });
}
