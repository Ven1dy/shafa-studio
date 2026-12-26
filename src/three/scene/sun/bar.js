/* Панель солнца: ползунок времени, сторона окна, время года, показ суток */
import { Store } from '../../../base/store/index.js';
import { $ } from '../../../base/lib/dom.js';
import { Sun } from '../../../core/sun/index.js';
import { draw } from '../render/loop.js';
import { st } from '../render/stage.js';
import { state } from '../state.js';
import { tool } from '../tools/tools.js';
import { playSun, sunLight } from './mode.js';
import { readView, saveView } from './view.js';

const SAY = {
  front: 'Солнце на фасадах',
  room: 'Солнце только в комнате',
  away: 'Солнце не перед окном',
  night: 'Солнце за горизонтом',
};

/* Приводит панель к state.sun */
export function showBar() {
  const s = state.sun;
  $('snbar').hidden = !s;
  if (!s) return;
  const time = (Math.floor(s.time / 10) * 10) % 1440,
    text = Sun.clock(time),
    [rise, set] = Sun.daylight(Sun.DAYS[s.season]).map(m => Sun.clock(Math.round(m / 5) * 5));
  $('snT').value = time;
  $('snT').setAttribute('aria-valuetext', text);
  $('snV').textContent = text;
  $('snF').value = s.side;
  $('snS').value = s.season;
  $('snP').setAttribute('aria-pressed', !!s.play);
  $('snP').setAttribute('aria-label', s.play ? 'Остановить показ суток' : 'Показать сутки');
  $('snN').textContent = SAY[Sun.reach(sunLight(), Sun.opening(state.b), state.b)];
  $('snD').textContent = `День ${rise} - ${set}`;
}

const change = part => {
  if (!state.sun) return;
  Object.assign(state.sun, part);
  showBar();
  draw();
};

export function initSunBar() {
  $('snF').innerHTML = Sun.SIDES.map((name, i) => `<option value="${i}">${name}</option>`).join('');
  $('snT').oninput = e => {
    const time = +e.target.value; // остановка показа записывает в ползунок прежнее время
    playSun(false);
    change({ time });
  };
  $('snP').onclick = () => playSun(!state.sun.play);
  $('snX').onclick = () => tool('sun', false);
  $('snF').onchange = $('snS').onchange = () => {
    change({ side: +$('snF').value, season: $('snS').value });
    saveView(state.sun.side, state.sun.season);
  };
  Store.on(() => {
    const { side, season } = readView();
    if (state.sun && (state.sun.side !== side || state.sun.season !== season)) change({ side, season });
  });
  // панели разреза и прогулки стоят над этой панелью
  new ResizeObserver(() => st.style.setProperty('--snh', `${$('snbar').offsetHeight}px`)).observe($('snbar'));
}
