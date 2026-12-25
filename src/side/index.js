/* Боковая панель скрывается и открывается одной кнопкой на ее краю. Состояние хранится отдельно для каждого раздела */

const KEY = 'garderob-side';
let mem = {};

function load() {
  try {
    mem = JSON.parse(localStorage.getItem(KEY)) || {};
  } catch (e) {}
}

function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(mem));
  } catch (e) {}
}

function setup(side) {
  const app = side.parentElement,
    name = side.getAttribute('aria-label'),
    id = app.id;
  if (id === 'p-album') return;
  const b = document.createElement('button');
  b.className = 'fold';
  b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg><span></span>';
  b.setAttribute('aria-label', 'Панель: ' + name);
  app.append(b);
  const label = b.querySelector('span');
  label.textContent = name;

  const set = wide => {
    app.classList.toggle('wide', wide);
    b.title = wide ? 'Открыть панель' : 'Скрыть панель';
    b.setAttribute('aria-expanded', !wide);
  };
  b.onclick = () => {
    const wide = !app.classList.contains('wide');
    set(wide);
    mem[id] = wide ? 1 : 0;
    save();
  };
  set(!!mem[id]);

  // на кнопке скрытой панели видно название выбранной детали
  const card = side.querySelector('#card');
  if (card)
    new MutationObserver(() => {
      const h = card.querySelector('h2'),
        t = (h && h.textContent.trim().replace(/^Материалы$/, '')) || name;
      if (label.textContent !== t) label.textContent = t;
    }).observe(card, { childList: true, subtree: true, characterData: true });
}

export function initSide() {
  load();
  document.querySelectorAll('.app>.side').forEach(setup);
}
