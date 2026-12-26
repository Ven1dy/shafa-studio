/* Список своих обрезков: запись одной строкой, проверка ввода, добавление */
const MIN = 100;
const MAX = 3000;
const MOST = 20; // строк в списке и одинаковых обрезков в строке

/* Обрезок: k материал, d декор (пусто - исходная плита), L и W размер, n количество, clean кромка чистая.
   Запись: "B.1200.600.2|B-k003.900.400.1.c" */
const ROW = /^([FBDH])(?:-([a-z0-9]+))?\.(\d+)\.(\d+)\.(\d+)(\.c)?$/;

const whole = (v, a, b) => Number.isInteger(v) && v >= a && v <= b;

/* Причина не принимать обрезок или пустая строка */
export function wrong({ L, W, n }) {
  for (const [name, v] of [
    ['Длина', L],
    ['Ширина', W],
  ])
    if (!whole(v, MIN, MAX)) return `${name}: нужно целое число от ${MIN} до ${MAX} мм.`;
  return whole(n, 1, MOST) ? '' : `Количество: нужно целое число от 1 до ${MOST}.`;
}

/* Поврежденные строки пропускаются */
export const read = text =>
  (typeof text === 'string' ? text.split('|') : [])
    .map(t => ROW.exec(t))
    .filter(Boolean)
    .map(([, k, d = '', L, W, n, c]) => ({ k, d, L: +L, W: +W, n: +n, clean: !!c }))
    .filter(p => !wrong(p))
    .slice(0, MOST);

export const write = list =>
  list.map(p => `${p.k}${p.d ? '-' + p.d : ''}.${p.L}.${p.W}.${p.n}${p.clean ? '.c' : ''}`).join('|');

const same = (a, b) => ['k', 'd', 'L', 'W', 'clean'].every(f => a[f] === b[f]);

/* Новый список или текст ошибки. Без рисунка (grain) длина - большая сторона. Одинаковые обрезки складываются */
export function add(list, piece, grain) {
  const p = grain ? piece : { ...piece, L: Math.max(piece.L, piece.W), W: Math.min(piece.L, piece.W) },
    old = list.find(x => same(x, p)),
    next = old ? list.map(x => (x === old ? { ...x, n: x.n + p.n } : x)) : [...list, p];
  if (old && old.n + p.n > MOST) return `Одинаковых обрезков может быть не больше ${MOST}.`;
  return next.length > MOST ? `В списке может быть не больше ${MOST} строк.` : next;
}

/* Обрезки материала k с декором d, каждый отдельно, в постоянном порядке: от него зависит раскладка */
export const pieces = (list, k, d) =>
  list
    .filter(p => p.k === k && p.d === d)
    .sort((a, b) => b.L * b.W - a.L * a.W || b.L - a.L || a.clean - b.clean)
    .flatMap(({ L, W, n, clean }) => Array.from({ length: n }, () => ({ L, W, clean })));
