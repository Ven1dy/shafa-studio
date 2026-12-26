/* Раздел "Закупка" */
import { $ } from '../../../base/lib/dom.js';
import { esc, pl } from '../../../base/lib/format.js';
import { xls } from '../export/excel.js';
import { state } from '../state.js';
import { compare } from '../compare/view.js';
import { buyList } from './buy-list.js';
import { ownKey } from './jobs.js';
import { initJobs, showJobs } from './jobs-view.js';
import { MORE } from './prices-more.js';
import { SEEN } from './prices.js';
import { Store } from '../../../base/store/index.js';

const pend = {};
let built = ''; // выбор работ, по которому собраны строки
export const price = x => (x.id in pend ? pend[x.id] || 0 : Store.num('price-' + x.id, x.from ? x.from.p : 0));
export const mon = v => Math.round(v).toLocaleString('ru-RU').replace(/\s/g, ' ') + ' грн';

const num = v => String(v).replace('.', ',');
const shop = (url, t) => `<a href="${url}" target="_blank" rel="noopener">${t}</a>`;
export const source = f =>
  f?.file
    ? `. ${num(f.p)} грн ${esc(f.as)}`
    : f
      ? `. ${shop(f.url, 'Kronas')}: ${num(f.p)} грн, ${esc(f.as)}${f.also ? `. В поиске есть и ${esc(f.also)}` : ''}`
      : '';

/* Прайс для справки под сметой */
function more() {
  let g = '';
  $('bMore').innerHTML = MORE.map(
    x =>
      `${x.group !== g ? `<tr><th colspan="2">${esc((g = x.group))}</th></tr>` : ''}<tr><td>${shop(x.url, esc(x.name))}${x.note ? `<small>${esc(x.note)}</small>` : ''}</td><td class="r">${num(x.p)} грн / ${x.unit}</td></tr>`,
  ).join('');
  $('bSeen').textContent = SEEN;
}

export function buy() {
  let g = '';
  built = ownKey();
  state.BUY = buyList(state.T, state.HARD);
  $('blist').innerHTML = state.BUY.map(
    x =>
      `${x.g !== g ? `<h3>${(g = x.g)}</h3>` : ''}<div class="by" data-id="${x.id}">${/^job/.test(x.id) ? '<span></span>' : `<button class="ck" data-b="${x.id}" aria-label="${esc(x.n)}: куплено"></button>`}<div class="bn"><span>${esc(x.n)}</span><small>${esc(x.w)}${source(x.from)}</small></div><b class="bq">${x.u === 'лист' ? pl(x.q, 'лист', 'листа', 'листов') : x.q + ' ' + x.u}</b><label>Цена за ${{ шт: 'штуку', компл: 'комплект', упак: 'упаковку', туб: 'тубу', м: 'метр', отв: 'отверстие', лист: 'лист' }[x.u.replace('.', '')]}<input data-pr="${x.id}" inputmode="decimal" autocomplete="off" placeholder="0"></label><span class="bs"></span></div>`,
  ).join('');
  money(true);
}

export function money(all) {
  if (built !== ownKey()) return buy();
  let sum = 0,
    no = 0,
    got = 0;
  const G = {};
  for (const x of state.BUY) {
    const p = price(x),
      r = $('blist').querySelector(`[data-id="${x.id}"]`),
      i = r.querySelector('input'),
      c = r.querySelector('.ck'),
      on = Store.has('buy-' + x.id);
    if (p) {
      sum += p * x.q;
      G[x.g] = (G[x.g] || 0) + p * x.q;
    } else no++;
    if (on) got++;
    if (all || document.activeElement !== i) i.value = p ? num(p) : '';
    r.querySelector('.bs').textContent = p ? mon(p * x.q) : '';
    if (c) c.setAttribute('aria-pressed', on);
    r.classList.toggle('got', on);
  }
  const own = showJobs(price, mon);
  $('bnums').innerHTML =
    `<div><b>${mon(sum)}</b>${no ? `пока без ${pl(no, 'позиции', 'позиций', 'позиций')}` : 'всего'}</div><div><b>${got}</b>из ${state.BUY.filter(x => !/^job/.test(x.id)).length} куплено</div>` +
    Object.keys(G)
      .map(g => `<div><b>${mon(G[g])}</b>${g.split(',')[0].toLowerCase()}</div>`)
      .join('') +
    (own ? `<div><b>${mon(own)}</b>снято: делаю сам</div>` : '');
  compare();
}

let prT = {};

const say2 = t => {
  $('msg2').textContent = t;
};

export function initBuy() {
  more();
  initJobs();
  $('blist').addEventListener('input', e => {
    const id = e.target.dataset.pr;
    if (!id) return;
    const v = parseFloat(e.target.value.replace(/\s/g, '').replace(',', '.')),
      ok = e.target.value.trim() === '' || (v >= 0 && v < 1e6);
    e.target.setAttribute('aria-invalid', !ok);
    if (!ok) return;
    clearTimeout(prT[id]);
    // пустое поле у позиции с ценой по умолчанию хранится как 0, иначе она вернулась бы в сумму
    pend[id] = e.target.value.trim() === '' ? (state.BUY.find(x => x.id === id).from ? 0 : null) : v;
    prT[id] = setTimeout(() => {
      const p = pend[id];
      delete pend[id];
      Store.set('price-' + id, p);
      money();
    }, 400);
  });
  $('blist').addEventListener('click', e => {
    const k = e.target.dataset.b;
    if (k) Store.set('buy-' + k, !Store.has('buy-' + k));
  });
  $('bCopy').onclick = async () => {
    let g = '';
    const t = state.BUY.filter(x => x.q && !/^job/.test(x.id) && !Store.has('buy-' + x.id))
      .map(x => `${x.g !== g ? `\n${(g = x.g)}\n` : ''}- ${x.n}: ${x.q} ${x.u}`)
      .join('\n')
      .trim();
    try {
      await navigator.clipboard.writeText('Здравствуйте! Подскажите наличие и цену:\n\n' + t);
      say2('Список скопирован, без уже купленного.');
    } catch (e) {
      say2('Браузер не разрешил скопировать.');
    }
  };
  $('bXl').onclick = async () => {
    say2('Готовлю Excel...');
    await xls();
    say2($('msg').textContent);
  };
}
