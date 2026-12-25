/* Страницы: фурнитура, шаги сборки, проверка, содержание */
import { add, tb, mkb, seal, bk } from './blocks.js';
import { state } from '../state.js';
import { Film } from '../../../three/film/index.js';
import { esc } from '../../../base/lib/format.js';

/* Фурнитура и шаги сборки */
export function stepPages(im) {
  add(
    'Фурнитура',
    'Фурнитура и крепеж',
    tb(
      ['Позиция', 'Нужно', 'Зачем'],
      state.D.HARD.map(h => h.slice(0, 3).map(esc)),
    ),
  );
  const N = Film.STEPS.length,
    last = Film.STEPS[N - 1];
  for (let i = 0; i < N - 1; i += 6)
    add(
      'Сборка',
      `Сборка, шаги ${i + 1}-${Math.min(i + 6, N - 1)}`,
      `<div class="steps">${Film.STEPS.slice(i, Math.min(i + 6, N - 1))
        .map(
          (s, j) =>
            `<div><img src="${Film.shot(i + j, 680, 408)}" alt="" style="aspect-ratio:5/3"><b>${i + j + 1}. ${esc(s.t)}</b>${esc(s.s)}${mkb(state.D.key && state.D.key.step(i + j), 'Собрано')}${seal(state.D.key && state.D.key.step(i + j), 'Собрано')}</div>`,
        )
        .join('')}</div>`,
      { steps: [i, Math.min(i + 6, N - 1) - 1] },
    );
  add(
    'Сборка',
    `Сборка, шаг ${N}`,
    bk(
      `<span>${N}. ${esc(last.t)}</span>${mkb(state.D.key && state.D.key.step(N - 1), 'Собрано')}`,
      im(Film.shot(N - 1, 1396, 1100), 550) + seal(state.D.key && state.D.key.step(N - 1), 'Собрано'),
    ) + `<p style="font-size:15px">${esc(last.s)}</p>`,
    { steps: [N - 1, N - 1] },
  );
}

/* Проверка до распила и содержание */
export function checkPages() {
  const li = a => `<ul>${a.map(x => `<li><b>${esc(x[0])}</b> ${esc(x[1])}</li>`).join('')}</ul>`;
  add(
    'Проверка',
    'Проверить до распила',
    bk('Проверить до распила', li(state.D.ASK)) + bk('Принятые решения', li(state.D.DEC)),
  );
  const toc = [];
  state.pages.forEach((p, i) => {
    if (p.sec && (p.sec !== 'Детали' || state.pages[i - 1].sec !== 'Детали'))
      toc.push({ t: p.sec === 'Детали' ? 'Детали и отверстия' : p.title, sec: p.sec, n: i + 1 });
  });
  state.pages[1].html = `<div class="cont">${toc.map(x => `<div data-go="${x.n}"><span>${esc(x.sec === 'Раскрой' ? 'Раскрой: ' + x.t : x.t)}</span>${x.n}</div>`).join('')}</div>`;
}
