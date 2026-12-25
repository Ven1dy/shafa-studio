/* Анимация страниц по видам: раскрой, детали, остальные */

/* Лист раскроя: резы по порядку, детали отделяются */
export function playSheet({ e, P, all, A, show, pop }) {
  // лист раскроя: резы по порядку, детали отделяются
  const v = e.querySelector('.bk>svg'),
    T = 2600 / P.cuts,
    C = [...v.children].filter(x => /^(path|circle|text)$/.test(x.tagName));
  all('g[data-i]', v).forEach(g => A(g, [{ opacity: 0 }, { opacity: 1 }], 150 + P.put[g.dataset.i] * T, 380));
  for (let i = 0; i < C.length; i += 3) {
    const d = 100 + (+C[i + 2].textContent - 1) * T,
      l = C[i];
    l.setAttribute('pathLength', 1);
    l.style.strokeDasharray = 1;
    const a = A(
      l,
      [
        { strokeDashoffset: 1, stroke: '#ffb020', strokeWidth: '30px' },
        { strokeDashoffset: 0, stroke: '#ff7a1a', strokeWidth: '18px', offset: 0.6 },
        { strokeDashoffset: 0, strokeWidth: '5px' },
      ],
      d,
      520,
      'ease-out',
    );
    a.onfinish = a.oncancel = () => {
      l.style.strokeDasharray = '';
      l.removeAttribute('pathLength');
    };
    for (const c of [C[i + 1], C[i + 2]]) {
      c.style.transformBox = 'fill-box';
      c.style.transformOrigin = 'center';
      A(c, pop, d + 180, 380);
    }
  }
  show(all('tbody tr'), 300, 90);
}

/* Детали: место в шкафу и отверстия */
export function playParts(all, A, show, pop) {
  all('.bk').forEach((b, i) => {
    const d = i * 260;
    all('.loc path', b).forEach((x, j) =>
      A(
        x,
        [
          { opacity: 0, transform: 'translate(0,-620px)' },
          { opacity: 1, transform: 'translate(0,24px)', offset: 0.75 },
          { opacity: 1, transform: 'none' },
        ],
        d + 80 + j * 130,
        620,
      ),
    );
    const h = all('[data-h]', b);
    h.forEach((x, j) => {
      x.style.transformBox = 'fill-box';
      x.style.transformOrigin = 'center';
      A(x, pop, d + 260 + j * Math.min(45, 900 / h.length), 360);
    });
    show(all('.hl div', b), d + 420, 70);
    show(all('tr', b), d + 60, 60);
  });
}

/* Остальные страницы: виды, шаги, таблицы, бирки */
export function playRest({ all, A, show, wipe, up }) {
  all('.bk svg').forEach((v, i) => {
    const r = all('rect', v),
      g = Math.min(26, 900 / (r.length || 1));
    r.forEach((x, j) =>
      A(
        x,
        [
          { opacity: 0, transform: 'translate(0,-70px)' },
          { opacity: 1, transform: 'none' },
        ],
        i * 160 + j * g,
        460,
      ),
    );
    show(all('path,text,circle', v), 700 + i * 160, 28, [{ opacity: 0 }, { opacity: 1 }]);
  });
  all('.steps>div').forEach((x, i) => {
    wipe(x.querySelector('img'), i * 170);
    A(x, up, i * 170, 480);
  });
  all('.bk>img').forEach((x, i) => wipe(x, i * 200));
  show(all('.cont div'), 80, 38);
  all('tbody').forEach((b, i) => show([...b.rows], 120 + i * 160, 38));
  show(all('li'), 100, 60);
  show(all('.lb'), 60, 26, [
    { opacity: 0, transform: 'scale(.86)' },
    { opacity: 1, transform: 'none' },
  ]);
  show(all('[class^=m-]'), 60, 110, up);
}
