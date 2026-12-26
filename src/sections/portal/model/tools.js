/* Панель инструментов 3D и клавиши */
import { $ } from '../../../base/lib/dom.js';
import { nf } from '../../../base/lib/format.js';
import { fileName } from '../export/file-name.js';
import { save } from '../export/save.js';
import { card } from './card.js';
import { groups2 } from './groups.js';
import { state } from '../state.js';
import { showWhere } from '../where/panel.js';
import { Scene } from '../../../three/scene/index.js';

let s3 = 0;

export const say3 = t => {
  $('say3').textContent = t;
  clearTimeout(s3);
  s3 = setTimeout(() => ($('say3').textContent = ''), 3000 + t.length * 45);
};

const HINT = {
  tape: 'Нажмите на две точки. Замер сам прилипает к углам и кромкам.',
  xray: '',
  cut: '',
  shelf: '',
  load: '',
  where: '',
  things: 'Вещи нарисованы для масштаба, размеры примерные.',
  eve: '',
  sun: '',
  walk: matchMedia('(pointer:coarse)').matches
    ? 'Круг справа: идти. Палец по экрану: смотреть. Нажмите на дверь или ящик, чтобы открыть.'
    : 'W A S D или стрелки: идти, Shift быстрее. Мышь с зажатой кнопкой: смотреть. Нажмите на дверь или ящик, чтобы открыть.',
};

export const tools = k => {
  say3('');
  document.querySelectorAll('#tools [data-t]').forEach(x => x.setAttribute('aria-pressed', Scene.is(x.dataset.t)));
  showWhere();
};

const full = () => {
  if (document.fullscreenElement) document.exitFullscreen();
  else
    $('p-model')
      .querySelector('.work')
      .requestFullscreen()
      .catch(() => say3('Браузер не разрешил полный экран.'));
};

export const picked = q => {
  if (q && q.n) state.opened = q.layer;
  card(q);
  groups2();
  const a = $('groups').querySelector('[data-n][aria-pressed=true]');
  if (a && innerWidth > 760) a.scrollIntoView({ block: 'nearest' });
};

/* Клавиши инструментов 3D и кнопок под окном: код клавиши - data-t инструмента или id кнопки */
const TOOL_KEYS = {
  KeyR: 'tape',
  KeyS: 'cut',
  KeyX: 'xray',
  KeyV: 'things',
  KeyH: 'where',
  KeyL: 'eve',
  KeyP: 'walk',
  KeyI: 'led',
  KeyO: 'sun',
  KeyK: 'shelf',
  KeyG: 'load',
};
const BUTTON_KEYS = { KeyD: 'bDoors', KeyB: 'bDraw', KeyN: 'bTum', KeyM: 'bDim', KeyE: 'bBoom', KeyT: 'bTags' };

async function toolClick(e) {
  const x = e.target.closest('button');
  if (!x) return;
  const d = x.dataset;
  if (d.t) {
    const on = Scene.tool(d.t);
    say3(
      !on
        ? ''
        : d.t === 'led'
          ? `Лента под полками, ${nf(Scene.led)} м.${state.b.p.doors ? ' Горит, когда двери открыты.' : ''} В закупку не входит.`
          : (HINT[d.t] || '').replace('дверь или ', state.b.p.doors ? '$&' : ''),
    );
  } else if (d.do === 'help') $('help').showModal();
  else if (d.do === 'ar') $('ar').showModal();
  else if (d.do === 'full') full();
  else if (d.do === 'photo') {
    say3('Готовлю снимок...');
    const f = await Scene.photo();
    if (f) await save(fileName('garderob-3d.png'), f);
    say3($('msg').textContent);
  }
}

/* Клавиши действуют только в разделе 3D, без открытого окна и не в поле ввода текста */
function keyDown(e) {
  if (
    $('p-model').hidden ||
    document.querySelector('dialog[open]') ||
    e.ctrlKey ||
    e.metaKey ||
    e.altKey ||
    (/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) && !/^(range|checkbox)$/.test(e.target.type))
  )
    return;
  const c = e.code;
  if (TOOL_KEYS[c]) $('tools').querySelector(`[data-t=${TOOL_KEYS[c]}]`).click();
  else if (BUTTON_KEYS[c]) $(BUTTON_KEYS[c]).click();
  else if (c === 'KeyF' && document.fullscreenEnabled) full();
  else if (/^Digit[1-6]$/.test(c)) Scene.key(c[5]);
  else if (c === 'Escape') {
    Scene.key(c);
  } else return;
  e.preventDefault();
}

export function initModelTools() {
  $('tools').onclick = toolClick;
  if (!document.fullscreenEnabled) $('tools').querySelector('[data-do=full]').hidden = true;
  $('helpX').onclick = () => $('help').close();
  $('help').onclick = e => {
    if (e.target === $('help')) $('help').close();
  };
  addEventListener('keydown', keyDown);
  $('q2').oninput = groups2;
}
