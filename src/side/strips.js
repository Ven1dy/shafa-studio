/* Складывание панели гармошкой: полосы - копии панели, соседние повернуты навстречу */
const COUNT = 4;

/* Возвращает { a, set(k) }: a - слой с полосами, k: 0 развернута, 1 сложена */
export function strips(app, side) {
  const W = side.offsetWidth,
    w = W / COUNT,
    top = side.scrollTop,
    a = document.createElement('div');
  a.className = 'acc';
  const L = [...Array(COUNT)].map((_, i) => {
    const d = document.createElement('div'),
      c = side.cloneNode(true);
    d.style.width = w + 0.6 + 'px';
    c.style.left = -i * w + 'px';
    c.setAttribute('aria-hidden', true);
    c.inert = true;
    d.append(c);
    a.append(d);
    c.dataset.t = top;
    return d;
  });
  app.append(a);
  L.forEach(d => {
    d.firstChild.scrollTop = top;
  });
  return {
    a,
    set(k) {
      const th = (k * 88 * Math.PI) / 180,
        cw = w * Math.cos(th);
      let x = W - cw * COUNT,
        z = 0;
      L.forEach((d, i) => {
        const s = i % 2 ? 1 : -1;
        d.style.transform = `translate3d(${x.toFixed(2)}px,0,${z.toFixed(2)}px) rotateY(${(s * k * 88).toFixed(2)}deg)`;
        d.style.setProperty('--d', (k * (i % 2 ? 0.62 : 0.3)).toFixed(3));
        x += cw;
        z -= s * w * Math.sin(th);
      });
      a.style.opacity = k > 0.9 ? (1 - k) * 10 : 1;
    },
  };
}
