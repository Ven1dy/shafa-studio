/* Управление показом анимации: ползунок, щелчок по кадру, клавиши */
import { Film } from '../../../three/film/index.js';
import { $ } from '../../../base/lib/dom.js';

/* ползунок: на время перетаскивания показ останавливается, после отпускания продолжается */
function initBar() {
  let resume = false;
  $('fBar').oninput = e => {
    // значение читается до паузы: вывод кадра ставит ползунок на текущее время
    const part = e.target.value / 1000,
      [a, z] = Film.range;
    if (Film.playing) {
      resume = true;
      Film.play(false);
    }
    // конец раздела не включается: с этой точки начинается фильм
    Film.seek(Math.min(z - 0.001, a + part * (z - a)));
  };
  $('fBar').onchange = () => {
    if (resume && Film.time < Film.range[1] - 0.1) Film.play(true);
    resume = false;
  };
}

/* щелчок по кадру - пуск и пауза, перетаскивание - поворот камеры */
function initStageClick() {
  const stage = $('fstage');
  let press = null;
  stage.addEventListener(
    'pointerdown',
    e => {
      const single = e.isPrimary && e.button === 0 && !e.target.closest('button');
      press = single ? { x: e.clientX, y: e.clientY, turned: Film.turned } : null;
    },
    true,
  );
  stage.addEventListener('pointerup', e => {
    if (!press || !e.isPrimary) return;
    const { x, y, turned } = press;
    press = null;
    if (Math.hypot(e.clientX - x, e.clientY - y) > 6) return;
    // нажатие без сдвига не считается поворотом камеры
    Film.turned = turned;
    Film.play(!Film.playing);
  });
  stage.addEventListener('pointercancel', () => (press = null));
}

function initKeys() {
  // после щелчка мышью фокус снимается: иначе пробел повторно нажимает кнопку вместо паузы
  $('p-film').addEventListener('click', e => {
    const button = e.target.closest('button');
    if (button && e.detail) button.blur();
  });
  addEventListener('keydown', e => {
    if (
      $('p-film').hidden ||
      document.querySelector('dialog[open]') ||
      e.ctrlKey ||
      e.metaKey ||
      e.altKey ||
      (/^(INPUT|TEXTAREA|SELECT|BUTTON|A)$/.test(e.target.tagName) && !(e.target === $('fBar') && e.code === 'Space'))
    )
      return;
    if (e.code === 'Space') Film.play(!Film.playing);
    else if (e.code === 'ArrowRight') Film.step(1);
    else if (e.code === 'ArrowLeft') Film.step(-1);
    else if (e.code === 'KeyF') $('fFull').click();
    else return;
    e.preventDefault();
  });
}

export function initFilmControl() {
  initBar();
  initStageClick();
  initKeys();
  $('fPlay').onclick = () => Film.play(!Film.playing);
  $('fPrev').onclick = () => Film.step(-1);
  $('fNext').onclick = () => Film.step(1);
}
