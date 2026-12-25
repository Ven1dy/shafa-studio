/* Приемка: сводка в разделе "Детализация" и текст замечаний для цеха */
import { $ } from '../../../base/lib/dom.js';
import { esc, f1 } from '../../../base/lib/format.js';
import { state } from '../state.js';
import { Verify } from '../../../core/verify/index.js';
import { openFact, openNext } from './card.js';
import { countFacts, partName } from './facts.js';

const HEAD = ['Деталь', 'По проекту, мм', 'Отклонение'];

const table = wrong =>
  `<table class="stack"><thead><tr>${HEAD.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${wrong
    .map(
      ({ v, i, r }) =>
        `<tr data-v="${esc(v.key)}" data-i="${i}"><td data-l="${HEAD[0]}">${esc(partName(v, i))}</td><td data-l="${HEAD[1]}" class="r">${f1(v.L)} x ${f1(v.W)}</td><td data-l="${HEAD[2]}">${esc(r.l.join(', '))}</td></tr>`,
    )
    .join('')}</tbody></table>`;

export function board() {
  const { all, got, wrong } = countFacts();
  $('fcB').innerHTML =
    `<progress max="${all}" value="${got}" aria-label="Проверено деталей"></progress><p>${got ? `Проверено ${got} из ${all}, с отклонением ${wrong.length}.` : `Когда привезут детали из цеха, проверьте размеры: ${all} шт. Удобнее с телефона, по QR-коду на бирке.`}</p>${wrong.length ? table(wrong) : ''}`;
  $('fcGo').hidden = got === all;
  $('fcGo').textContent = got ? 'Продолжить приемку' : 'Начать приемку';
  $('fcCp').hidden = !wrong.length;
}

const claim = () =>
  [
    'Здравствуйте! При приемке деталей нашел отклонения:',
    '',
    ...countFacts().wrong.map(
      ({ v, i, r }) => `- ${partName(v, i)}: по проекту ${f1(v.L)} x ${f1(v.W)} мм, ${r.l.join(', ')}`,
    ),
    '',
    `Размеры готовые, с кромкой. Допуск ${f1(Verify.TOL)} мм.`,
  ].join('\n');

export function initAcceptBoard() {
  $('fcGo').onclick = () => openNext(null);
  $('fcB').onclick = e => {
    const row = e.target.closest('[data-v]');
    if (row)
      openFact(
        state.b.variants.find(v => v.key === row.dataset.v),
        +row.dataset.i,
      );
  };
  $('fcCp').onclick = async () => {
    try {
      await navigator.clipboard.writeText(claim());
      $('fcM').textContent = 'Текст для цеха скопирован.';
    } catch (e) {
      $('fcM').textContent = 'Браузер не разрешил скопировать.';
    }
  };
}
