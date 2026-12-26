/* Пошаговая сборка: детали, фурнитура и инструмент каждого шага для окна мастерской */
import { WC } from '../../../core/calc/index.js';
import { Film } from '../../../three/film/index.js';
import { $ } from '../../../base/lib/dom.js';
import { f1, pl } from '../../../base/lib/format.js';
import { Shop } from '../../shop/index.js';
import { go } from '../links/route.js';
import { kA } from '../marks.js';
import { state } from '../state.js';
import { inShop } from './jobs.js';
import { TOOLS } from './jobs-tools.js';

/* Цвет крепежа на снимке шага: переменная --k-... */
const DOT = {
  confirmat: 'conf',
  minifix: 'mini',
  dowel: 'dow',
  'screw-30': 'scr',
  hinge: 'hinge',
  rail: 'run',
  'rail-n': 'run',
  anchor: 'an',
};

const HAND = ['dowel', 'plate', 'rail', 'rail-n', 'leg', 'glue', 'staple', 'hinge', 'handle'];

/* Инструмент по фурнитуре шага. Сверла нужны, если отверстия не отданы в цех */
function toolsOf(codes) {
  const has = c => codes.includes(c),
    keys = [
      codes.some(c => !HAND.includes(c)) && 'driver',
      has('anchor') && 'hammer',
      ...(has('confirmat') && !inShop('kt') ? ['step', 'clamp'] : []),
      has('screw-30') && !inShop('sc') && 'd45',
    ].filter(Boolean),
    list = keys.map(k => TOOLS[k].join(', '));
  if (has('staple')) list.push('Степлер под мебельные скобы');
  return list;
}

/* HARD - список фурнитуры, строка: [название, количество, пояснение, код]. all - шаги от WC.assembly */
function hardOf(list, all) {
  return list.map(({ code, qty }) => {
    const [name, total] = state.HARD.find(h => h[3] === code),
      only = all.filter(s => s.hard.some(h => h.code === code)).length === 1,
      set = /^rail/.test(code),
      about = code === 'staple' ? 'около ' : '',
      say = set ? ['комплект', 'комплекта', 'комплектов'] : ['штука', 'штуки', 'штук'];
    return {
      name,
      dot: DOT[code] || '',
      qty: qty !== null ? `${about}${qty} ${set ? 'компл.' : 'шт.'}` : only ? total : '',
      say: qty !== null ? about + pl(qty, ...say) : only ? total : '',
      note: qty !== null || only ? '' : `на шаг не рассчитано, на весь шкаф ${total}`,
    };
  });
}

function list() {
  const all = WC.assembly(state.b, Film.STEPS),
    used = new Set(all.flatMap(s => s.hard.map(h => h.code)));
  return all.map((s, i) => ({
    title: Film.STEPS[i].t,
    text: Film.STEPS[i].s,
    mark: kA(i),
    from: s.from.map(n => n + 1),
    parts: s.parts.map(({ v, qty }) => ({
      key: v.key,
      name: v.name + (v.tag ? ', ' + v.tag : ''),
      size: `${f1(v.L)} x ${f1(v.W)} x ${v.mat === 'H' ? 3 : 18} мм`,
      qty,
    })),
    hard: hardOf(s.hard, all),
    tools: toolsOf(s.hard.map(h => h.code)),
    // штангу ставит заказчик, шага для нее нет: она названа на последнем шаге
    rest: i === all.length - 1 ? state.HARD.filter(h => !used.has(h[3])).map(h => `${h[0]}, ${h[1]}`) : [],
  }));
}

const BUILD = {
  list,
  version: () => JSON.stringify(state.b.p),
  shot: (i, w, h) => Film.shot(i, w, h, true),
  film(i) {
    go('film');
    Film.chap(Film.chaps.findIndex(c => c.ph === 2 && c.i === i));
    Film.play(true);
  },
};

export function initBuildButton() {
  Shop.init({ build: BUILD });
  $('bsGo').onclick = () => {
    if (Film.playing) Film.play(false);
    Shop.build();
  };
}
