/* Обмер ниши: окно, ввод замеров, пример, очистка */
import { $ } from '../../../base/lib/dom.js';
import { parseNum } from '../../../base/lib/format.js';
import { Store } from '../../../base/store/index.js';
import { inside } from '../sizes.js';
import { state } from '../state.js';
import { Verify } from '../../../core/verify/index.js';
import { drawNiche } from './drawing.js';
import { DEMO, fillForm, fits, KEYS, makeForm, saved, split } from './points.js';
import { showResult, surveyText } from './result.js';

let demo = false; // показан пример, замеры пользователя не меняются
let hot = ''; // замер, поле которого активно
let undo = null; // замеры до очистки
const bad = new Set(); // замеры с ошибкой ввода

const measured = () => (demo ? DEMO : saved());
const say = t => ($('svM').textContent = t);

/* Обновляет открытое окно. all - записать значения во все поля */
export function showSurvey(all) {
  if (!$('sv').open) return;
  const m = measured(),
    r = Verify.survey(state.b.p, m),
    got = KEYS.filter(key => m[split(key)[0]][split(key)[1]] !== null).length;
  fillForm(m, { all, locked: demo, bad });
  drawNiche(m, r, hot);
  showResult(r);
  $('svN').textContent = demo
    ? 'Это пример с выдуманными числами. Ваши замеры не изменены.'
    : got
      ? `Заполнено ${got} из ${KEYS.length}`
      : 'Впишите замеры в миллиметрах. Результат появится по мере заполнения.';
  $('svGo').hidden = demo || !r.niche || !inside('pW', r.niche) || r.niche === state.b.p.niche;
  $('svGo').textContent = `Пересчитать шкаф под ${r.niche} мм`;
  $('svDemo').textContent = demo ? 'Закрыть пример' : 'Показать пример';
  $('svDemo').setAttribute('aria-pressed', demo);
  $('svCl').hidden = demo || (!got && !undo);
  $('svCl').textContent = undo && !got ? 'Вернуть замеры' : 'Очистить';
  $('svCp').hidden = demo || !got;
}

export function openSurvey() {
  demo = false;
  undo = null;
  hot = '';
  bad.clear();
  makeForm();
  say('');
  $('sv').showModal();
  $('sv').scrollTop = 0;
  showSurvey(true);
}

/* Первое нажатие очищает замеры, второе возвращает их */
function clearOrRestore() {
  if (undo) {
    const old = undo;
    undo = null;
    for (const k in old) Store.set(k, old[k]);
  } else {
    const old = {};
    for (const key of KEYS) {
      const v = Store.num('sv-' + key, null);
      if (v !== null) old['sv-' + key] = v;
    }
    for (const k in old) Store.set(k, null);
    undo = old;
  }
  bad.clear();
  showSurvey(true);
}

async function copy() {
  const m = saved();
  try {
    await navigator.clipboard.writeText(surveyText(m, Verify.survey(state.b.p, m)));
    say('Замеры скопированы.');
  } catch (e) {
    say('Браузер не разрешил скопировать.');
  }
}

/* Ширина записывается через поле "Ширина ниши", пересчет выполняет его обработчик */
function applyWidth() {
  const { niche } = Verify.survey(state.b.p, saved());
  $('pW').value = niche;
  $('pW').dispatchEvent(new Event('input', { bubbles: true }));
  say(`Ширина ниши теперь ${niche} мм: модель, раскрой и отверстия пересчитываются.`);
}

let timer = 0;

function typed(e) {
  const key = e.target.dataset.sv;
  if (!key || demo) return;
  const v = parseNum(e.target.value),
    ok = fits(key, v);
  bad[ok ? 'delete' : 'add'](key);
  e.target.setAttribute('aria-invalid', !ok);
  if (!ok) return;
  undo = null;
  Store.set('sv-' + key, v === null ? null : Math.round(v * 10) / 10);
  clearTimeout(timer);
  timer = setTimeout(showSurvey, 60);
}

export function initSurvey() {
  $('pSv').onclick = openSurvey;
  $('svGo').onclick = applyWidth;
  $('svDemo').onclick = () => {
    demo = !demo;
    bad.clear();
    showSurvey(true);
  };
  $('svCl').onclick = clearOrRestore;
  $('svCp').onclick = copy;
  $('svX').onclick = () => $('sv').close();
  $('sv').onclick = e => {
    if (e.target === $('sv')) $('sv').close();
  };
  $('svF').addEventListener('input', typed);
  $('svF').addEventListener('focusin', e => {
    hot = e.target.dataset.sv || '';
    showSurvey();
  });
  $('svF').addEventListener('focusout', () => (hot = ''));
  // Enter переводит к следующему полю
  $('svF').addEventListener('keydown', e => {
    if (e.key !== 'Enter') return;
    e.preventDefault();
    const l = [...$('svF').querySelectorAll('[data-sv]')],
      next = l[l.indexOf(e.target) + 1];
    if (!next) return;
    next.focus();
    next.select();
  });
  $('svD').onclick = e => {
    const g = e.target.closest('[data-to]');
    if (g) $('svF').querySelector(`[data-sv="${g.dataset.to}"]`).focus();
  };
}
