/* Раздел "Закупка" */
import { WC } from '../../../core/calc/index.js';
import { $ } from '../../../base/lib/dom.js';
import { esc, pl } from '../../../base/lib/format.js';
import { xls } from '../export/excel.js';
import { state } from '../state.js';
import { Store } from '../../../base/store/index.js';

const V159968 = 'https://viyar.ua/ua/catalog/dsp_lam_kronospan_k537_rw_dub_barokko_ristretto_2800x2070kh18mm/';

export function buyList() {
  // сколько купить: число после слова "купить", иначе первое число
  const unit = t => (/компл/.test(t) ? 'компл.' : /упаков/.test(t) ? 'упак.' : /туб/.test(t) ? 'туб.' : 'шт.'),
    qty = t => +(/купить (\d+)/.exec(t) || /(\d+) упаков/.exec(t) || /^(\d+)/.exec(t) || [0, 1])[1],
    c = state.T.cuts,
    sum = f => c.reduce((a, x) => a + f(x), 0),
    r0 = v => Math.ceil(v);
  return [
    ...c.map(x => ({
      id: 'mat-' + x.k,
      g: 'Плиты',
      n: WC.MAT[x.k].name,
      w: `${WC.MAT[x.k].L} x ${WC.MAT[x.k].W} мм, ${WC.MAT[x.k].use}`,
      q: x.sheets,
      u: 'лист',
      p: x.k === 'D' ? 4295.28 : 0,
      src: x.k === 'D' ? V159968 : '',
    })),
    ...state.T.edges.map(e => ({ id: 'edge-' + e.k, g: 'Кромка', n: e.name, w: 'с запасом 10 %', q: e.buy, u: 'м' })),
    ...state.HARD.map((h, i) => ({
      id: 'hw-' + (i + 1),
      g: 'Фурнитура и крепеж',
      n: h[0],
      w: h[2],
      q: qty(h[1]),
      u: unit(h[1]),
    })),
    {
      id: 'job-cut',
      g: 'Работы, если заказываете в цехе',
      n: 'Распил',
      w: 'длина всех резов',
      q: r0(sum(x => x.len)),
      u: 'м',
    },
    {
      id: 'job-edge',
      g: 'Работы, если заказываете в цехе',
      n: 'Поклейка кромки',
      w: 'по длине кромки на деталях',
      q: r0(state.T.edges.reduce((a, e) => a + e.m, 0)),
      u: 'м',
    },
    {
      id: 'job-hole',
      g: 'Работы, если заказываете в цехе',
      n: 'Сверление',
      w: 'все отверстия по картам',
      q: state.T.drilled,
      u: 'отв.',
    },
  ];
}

const pend = {};
export const price = x => (x.id in pend ? pend[x.id] || 0 : Store.num('price-' + x.id, x.p || 0));
const mon = v => Math.round(v).toLocaleString('ru-RU').replace(/\s/g, ' ') + ' грн';

export function buy() {
  let g = '';
  state.BUY = buyList();
  $('blist').innerHTML = state.BUY.map(
    x =>
      `${x.g !== g ? `<h3>${(g = x.g)}</h3>` : ''}<div class="by" data-id="${x.id}">${/^job/.test(x.id) ? '<span></span>' : `<button class="ck" data-b="${x.id}" aria-label="${esc(x.n)}: куплено"></button>`}<div class="bn"><span>${esc(x.n)}</span><small>${esc(x.w)}${x.src ? `. Цена <a href="${x.src}" target="_blank" rel="noopener">Viyar</a> на 25.12.2026, замените своей` : ''}</small></div><b class="bq">${x.u === 'лист' ? pl(x.q, 'лист', 'листа', 'листов') : x.q + ' ' + x.u}</b><label>Цена за ${{ шт: 'штуку', компл: 'комплект', упак: 'упаковку', туб: 'тубу', м: 'метр', отв: 'отверстие', лист: 'лист' }[x.u.replace('.', '')]}<input data-pr="${x.id}" inputmode="decimal" autocomplete="off" placeholder="0"></label><span class="bs"></span></div>`,
  ).join('');
  money(true);
}

export function money(all) {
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
    if (all || document.activeElement !== i) i.value = p ? String(p).replace('.', ',') : '';
    r.querySelector('.bs').textContent = p ? mon(p * x.q) : '';
    if (c) c.setAttribute('aria-pressed', on);
    r.classList.toggle('got', on);
  }
  $('bnums').innerHTML =
    `<div><b>${mon(sum)}</b>${no ? `пока без ${pl(no, 'позиции', 'позиций', 'позиций')}` : 'всего'}</div><div><b>${got}</b>из ${state.BUY.filter(x => !/^job/.test(x.id)).length} куплено</div>`;
}

let prT = {};

const say2 = t => {
  $('msg2').textContent = t;
};

export function initBuy() {
  $('blist').addEventListener('input', e => {
    const id = e.target.dataset.pr;
    if (!id) return;
    const v = parseFloat(e.target.value.replace(/\s/g, '').replace(',', '.')),
      ok = e.target.value.trim() === '' || (v >= 0 && v < 1e6);
    e.target.setAttribute('aria-invalid', !ok);
    if (!ok) return;
    clearTimeout(prT[id]);
    pend[id] = e.target.value.trim() === '' ? null : v;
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
    const t = state.BUY.filter(x => !/^job/.test(x.id) && !Store.has('buy-' + x.id))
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
