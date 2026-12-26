/* Блок "Работы: цех или сам" в разделе "Закупка" */
import { $ } from '../../../base/lib/dom.js';
import { esc } from '../../../base/lib/format.js';
import { LEVEL } from './jobs-kinds.js';
import { PRESETS } from './jobs-calc.js';
import { jobSums, pickOwn, setOwn } from './jobs.js';
import { shopText } from './jobs-text.js';
import { TOOLS } from './jobs-tools.js';
import { current } from '../projects/list.js';
import { Store } from '../../../base/store/index.js';

let list = []; // работы последнего вывода
// в закрытом проекте смета сохранена, выбор работ ее уже не меняет
const lock = () => (current().closed ? ' disabled' : '');

const ownIds = () => list.filter(j => j.own).map(j => j.id);

function row(j, money) {
  const side = (own, t) =>
    `<button data-job="${j.id}" data-own="${+own}" aria-pressed="${j.own === own}" aria-label="${esc(j.name)}: ${t.toLowerCase()}"${lock()}>${t}</button>`;
  return `<div class="jb${j.own ? ' own' : ''}"><div class="jn"><b>${esc(j.name)}</b> <span class="jl ${j.level}">${LEVEL[j.level]}</span><small>${esc(j.how)}</small>${j.tools.length ? `<small>Инструмент: ${esc(j.tools.map(t => TOOLS[t][0].replace(/^./, c => c.toLowerCase())).join(', '))}.</small>` : ''}</div><b class="jq">${j.q} ${esc(j.u)}</b><div class="seg">${side(false, 'Цех')}${side(true, 'Сам')}</div><span class="js">${j.p ? money(j.sum) : 'нет цены'}</span></div>`;
}

/* Порядок работ, который меняется из-за выбора */
function notes() {
  const own = new Set(ownIds()),
    holes = list.filter(j => j.kinds.length),
    out = [];
  if (own.has('cut') && list.some(j => /^edge/.test(j.id) && !j.own))
    out.push('Детали пилите вы, кромку клеит цех: заранее спросите, примут ли там чужой распил.');
  if (list.some(j => /^edge/.test(j.id) && j.own) && holes.some(j => !j.own))
    out.push('Сверлят после кромки: детали придется забрать из цеха и привезти второй раз.');
  if (holes.some(j => j.own) && holes.some(j => !j.own))
    out.push(
      'На картах и в DXF показаны все отверстия. Цеху передайте архив "Заказ в цех" из детализации: в нем только работы цеха.',
    );
  return out.map(t => `<p class="mut">${t}</p>`).join('');
}

function tools() {
  const ids = Object.keys(TOOLS).filter(t => list.some(j => j.own && j.tools.includes(t)));
  if (!ids.length) return '';
  const have = ids.filter(t => Store.has('tool-' + t)).length;
  return `<h4>Инструмент для своих работ</h4><p class="mut">Есть ${have} из ${ids.length}. Отметьте то, что уже есть. Цены инструмента в смету не входят.</p><div class="jt">${ids
    .map(
      t =>
        `<div><button class="ck" data-tool="${t}" aria-pressed="${Store.has('tool-' + t)}" aria-label="${esc(TOOLS[t][0])}: есть"></button><span>${esc(TOOLS[t][0])}<small>${esc(TOOLS[t][1])}</small></span></div>`,
    )
    .join('')}</div>`;
}

const presets = () =>
  PRESETS.map(
    p =>
      `<button data-set="${p.id}" aria-pressed="${list.every(j => j.own === p.own.includes(j.id))}"${lock()}>${p.name}</button>`,
  ).join('');

/* price - цена строки сметы, money - запись суммы. Возвращает снятую сумму */
export function showJobs(price, money) {
  const r = jobSums(price),
    at = document.activeElement?.dataset || {};
  list = r.list;
  $('jSet').innerHTML = presets();
  $('jSum').innerHTML = `<b>${money(r.shop)}</b> в цехе${r.saved ? `, <b>${money(r.saved)}</b> снято: делаю сам` : ''}`;
  $('jRows').innerHTML = list.map(j => row(j, money)).join('');
  $('jMore').innerHTML = notes() + tools();
  // вывод заменяет кнопки, фокус клавиатуры возвращается на ту же
  if (at.job) $('jRows').querySelector(`[data-job="${at.job}"][data-own="${at.own}"]`)?.focus();
  if (at.set) $('jSet').querySelector(`[data-set="${at.set}"]`)?.focus();
  if (at.tool) $('jMore').querySelector(`[data-tool="${at.tool}"]`)?.focus();
  return r.saved;
}

function press({ job, own, set, tool }) {
  if (tool) Store.set('tool-' + tool, !Store.has('tool-' + tool));
  if (set) setOwn(PRESETS.find(p => p.id === set).own);
  if (job) pickOwn(job, own === '1');
}

export function initJobs() {
  $('bJobs').innerHTML =
    '<h3>Работы: цех или сам</h3><div class="row" id="jSet"></div>' +
    '<p class="mut">Рекомендуемый: в цехе остается то, что требует станка или точной глубины, остальное сверлит шуруповерт при сборке.</p>' +
    '<p id="jSum" role="status"></p><details id="jAll"><summary>Выбрать по видам работ</summary><div id="jRows"></div>' +
    '<p class="mut small">Сборка и монтаж в смету не входят: цены на них нет в найденном прайсе.</p></details><div id="jMore"></div>' +
    '<div class="row"><button id="jCopy">Скопировать работы для цеха</button><span id="jMsg" role="status" class="mut"></span></div>';
  $('jAll').open = innerWidth > 760;
  $('bJobs').addEventListener('click', e => {
    const b = e.target.closest('button');
    if (b) press(b.dataset);
  });
  $('jCopy').onclick = async () => {
    try {
      await navigator.clipboard.writeText(shopText(list));
      $('jMsg').textContent = 'Список работ скопирован.';
    } catch (e) {
      $('jMsg').textContent = 'Браузер не разрешил скопировать.';
    }
  };
}
