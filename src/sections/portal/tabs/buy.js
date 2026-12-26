/* Раздел "Закупка" */
import { $ } from '../../../base/lib/dom.js';
import { esc, pl } from '../../../base/lib/format.js';
import { xls } from '../export/excel.js';
import { state } from '../state.js';
import { compare } from '../compare/view.js';
import { BILL, billLines } from '../catalog/bill.js';
import { buyList } from './buy-list.js';
import { ownKey } from './jobs.js';
import { initJobs, showJobs } from './jobs-view.js';
import { MORE } from './prices-more.js';
import { SEEN } from './prices.js';
import { Store } from '../../../base/store/index.js';
import { showFix } from '../catalog/fix-box.js';
import { flush, pending, typed } from '../catalog/fix-input.js';
import { current } from '../projects/list.js';

let built = ''; // выбор работ, цены и сохраненная смета, по которым собраны строки
const version = () => [ownKey(), Store.get('fix'), current().closed, Store.get(BILL), !!state.guest].join('|');
/* Действующая цена строки. В сохраненной смете она записана в самой строке */
export const price = x => {
  if (x.saved) return x.p;
  const v = pending(x.id);
  return v === undefined ? Store.num('price-' + x.id, x.from ? x.from.p : 0) : v || 0;
};
export const mon = v => Math.round(v).toLocaleString('ru-RU').replace(/\s/g, ' ') + ' грн';

const num = v => String(v).replace('.', ',');
const shop = (url, t) => `<a href="${url}" target="_blank" rel="noopener">${t}</a>`;
/* Ссылка на Kronas есть только у цены из прайса в коде */
export const source = f =>
  f?.file
    ? `. ${num(f.p)} грн ${esc(f.as)}`
    : f && !f.url
      ? `. ${[`${num(f.p)} грн`, esc(f.as || '')].filter(Boolean).join(', ')}`
      : f
        ? `. ${shop(f.url, 'Kronas')}: ${num(f.p)} грн, ${esc(f.as || '')}${f.also ? `. В поиске есть и ${esc(f.also)}` : ''}`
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
  built = version();
  state.BUY = buyList(state.T, state.HARD);
  $('blist').innerHTML = billLines()
    .map(
      x =>
        `${x.g !== g ? `<h3>${esc((g = x.g))}</h3>` : ''}<div class="by" data-id="${x.id}">${/^job/.test(x.id) ? '<span></span>' : `<button class="ck" data-b="${x.id}" aria-label="${esc(x.n)}: куплено"></button>`}<div class="bn"><span>${esc(x.n)}</span><small>${esc(x.w)}${source(x.from)}</small></div><b class="bq">${x.u === 'лист' ? pl(x.q, 'лист', 'листа', 'листов') : x.q + ' ' + esc(x.u)}</b><label>Цена за ${{ шт: 'штуку', компл: 'комплект', упак: 'упаковку', туб: 'тубу', м: 'метр', отв: 'отверстие', лист: 'лист' }[x.u.replace('.', '')] || 'единицу'}<input data-pr="${x.id}" inputmode="decimal" autocomplete="off" placeholder="0"></label><span class="bs"></span></div>`,
    )
    .join('');
  money(true);
}

export function money(all) {
  if (built !== version()) return buy();
  const closed = !!current().closed,
    lines = billLines();
  let sum = 0,
    no = 0,
    got = 0;
  const G = {};
  for (const x of lines) {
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
    i.readOnly = closed;
    r.querySelector('.bs').textContent = p ? mon(p * x.q) : '';
    if (c) c.setAttribute('aria-pressed', on);
    r.classList.toggle('got', on);
  }
  const own = showJobs(price, mon);
  $('bnums').innerHTML =
    `<div><b>${mon(sum)}</b>${no ? `пока без ${pl(no, 'позиции', 'позиций', 'позиций')}` : 'всего'}</div><div><b>${got}</b>из ${lines.filter(x => !/^job/.test(x.id)).length} куплено</div>` +
    Object.keys(G)
      .map(g => `<div><b>${mon(G[g])}</b>${esc(g.split(',')[0].toLowerCase())}</div>`)
      .join('') +
    (own ? `<div><b>${mon(own)}</b>снято: делаю сам</div>` : '');
  $('bOwn').hidden = closed;
  showFix();
  compare();
}

/* Строки собираются заново до остальных разделов: сравнение плит берет из них цену распила */
function changed(why) {
  if (why === 'open') flush();
  else if (why !== 'mode' && built !== version()) buy();
}

const say2 = t => {
  $('msg2').textContent = t;
};

export function initBuy() {
  more();
  initJobs();
  Store.on(changed);
  $('blist').addEventListener('input', e => typed(e, money));
  $('blist').addEventListener('click', e => {
    const k = e.target.dataset.b;
    if (k) Store.set('buy-' + k, !Store.has('buy-' + k));
  });
  $('bCopy').onclick = async () => {
    let g = '';
    const t = billLines()
      .filter(x => x.q && !/^job/.test(x.id) && !Store.has('buy-' + x.id))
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
