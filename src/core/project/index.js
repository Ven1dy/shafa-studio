/* Проект в списке: запись, проверка названия, новый код */

const LONGEST = 60; // знаков в названии

/* Виды моделей. Другой мебели нужна своя модель в core/model, до этого вид один */
export const MODELS = { wardrobe: 'Встроенный гардероб' };

const day = s => (typeof s === 'string' && /^\d{4}-\d\d-\d\d$/.test(s) ? s : '');

/* { name, model, made, closed, note }: made и closed - даты "2026-12-26", closed пуст у открытого проекта */
export function readProject(text) {
  let v = null;
  try {
    v = JSON.parse(text);
  } catch (e) {}
  if (!v || typeof v !== 'object' || typeof v.name !== 'string' || !v.name.trim()) return null;
  return {
    name: v.name.trim().slice(0, LONGEST),
    model: Object.hasOwn(MODELS, v.model) ? v.model : 'wardrobe',
    made: day(v.made),
    closed: day(v.closed),
    note: typeof v.note === 'string' ? v.note.slice(0, 300) : '',
  };
}

export const packProject = p => JSON.stringify(p);

/* Причина отказа или пустая строка. others - названия остальных проектов */
export function nameWrong(name, others) {
  const t = name.trim();
  if (!t) return 'Введите название проекта.';
  if (t.length > LONGEST) return `Название длиннее ${LONGEST} знаков.`;
  if (others.some(o => o.toLowerCase() === t.toLowerCase())) return 'Проект с таким названием уже есть.';
  return '';
}

/* Код нового проекта: буква p, время и случайное число в записи по основанию 36. taken - занятые коды */
export function newId(taken, time, random) {
  let n = Math.floor(random * 1296);
  const id = () => 'p' + time.toString(36) + n.toString(36).padStart(2, '0');
  while (taken.includes(id())) n = (n + 1) % 1296;
  return id();
}
