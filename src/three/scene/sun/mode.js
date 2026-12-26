/* Солнце: включение, плавная смена света, показ суток */
import { FX } from '../../../base/fx/index.js';
import { calm } from '../../../base/lib/dom.js';
import { Sun } from '../../../core/sun/index.js';
import { setEve } from '../render/light.js';
import { draw } from '../render/loop.js';
import { st } from '../render/stage.js';
import { state } from '../state.js';
import { showBar } from './bar.js';
import { aim, fitWindow, initBeam } from './beam.js';
import { initSky } from './sky.js';
import { readView } from './view.js';

const DAY = 1440;
let timer = 0;
let slow = 0; // счетчик долгих кадров до включения
let last = 13 * 60; // время при первом включении: солнце высоко, окно на юг освещено

export const sunLight = () => Sun.lightAt(Sun.DAYS[state.sun.season], state.sun.time, state.sun.side);

/* Доля вечера, к которой идет свет: кнопка "Вечер" или темнота за окном */
export const eveTo = () => (state.eve ? 1 : state.sun ? sunLight().eve : 0);

export function sunOn(on) {
  if (!on) {
    playSun(false);
    last = state.sun.time;
    state.slow = Math.min(state.slow, slow); // вторая карта теней замедляет кадр, без нее фотокачество снова доступно
  } else slow = state.slow;
  state.sun = on ? { time: last, play: 0, ...readView() } : null;
  st.classList.toggle('sun', on);
  showBar();
  draw();
}

/* Показ суток: play - сколько минут осталось до полного круга */
export function playSun(on) {
  const s = state.sun;
  clearTimeout(timer);
  if (!s) return;
  s.play = on ? DAY : 0;
  if (!on) s.time = (Math.round(s.time / 10) * 10) % DAY;
  else if (calm.matches) timer = setTimeout(hop, 1000);
  showBar();
  draw();
}

function forward(minutes) {
  const s = state.sun;
  s.time = (s.time + minutes) % DAY;
  s.play -= minutes;
  // при этих инструментах панель солнца скрыта, остановить показ было бы нечем
  if (s.play <= 0 || !st.clientWidth || state.where || state.edit || state.load) playSun(false);
  else showBar();
}

/* При настройке "меньше движения" показ идет шагами по часу */
function hop() {
  forward(60);
  if (state.sun.play) timer = setTimeout(hop, 1000);
  draw();
}

/* Приближает показанный свет к нужному на долю k. Возвращает наибольшую разницу до шага */
function approach(now, goal, k) {
  let gap = 0;
  const mix = (a, b) => {
    gap = Math.max(gap, Math.abs(b - a));
    return k === 1 ? b : a + (b - a) * k;
  };
  now.beam = mix(now.beam, goal.beam);
  for (const n of ['sky', 'rays', 'dir']) now[n] = now[n].map((v, i) => mix(v, goal[n][i]));
  return gap;
}

/* Шаг цикла кадров. Возвращает true, если нужен следующий кадр */
export function stepSun(dw) {
  if (!state.sun && !state.sky) return false;
  fitWindow();
  const run = state.sun && state.sun.play && !calm.matches;
  if (run) forward(Math.min(dw, 0.1) * 60);
  const sky = state.sky,
    goal = state.sun ? sunLight() : { ...sky, beam: 0, sky: [1, 1, 1] },
    now = sky || { ...goal, beam: 0, sky: [1, 1, 1] };
  let gap = approach(now, goal, calm.matches ? 1 : 1 - Math.exp(-dw * 8));
  if (gap && gap < 0.004) approach(now, goal, 1);
  if (!state.sun && gap < 0.004) state.sky = null;
  else state.sky = now;
  if (gap || state.sky !== sky) setEve(state.ev);
  else aim(state.sky, FX.ez(state.ev)); // сила лучей зависит и от растворения комнаты
  return !!run || gap > 0;
}

/* Свет сразу в конечном положении: для снимка */
export function settleSun() {
  if (!state.sun && !state.sky) return;
  fitWindow();
  state.sky = state.sun ? sunLight() : null;
  setEve(eveTo());
}

export function initSun() {
  initBeam();
  initSky();
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) playSun(false);
  });
}
