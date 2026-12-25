/* Живые снимки: двери открываются, шкаф разбирается */
import { alive } from './play.js';
import { cl, st, shift } from '../book/base.js';
import { ahead } from '../book/render.js';
import { state } from '../state.js';
import { calm, $ } from '../../../base/lib/dom.js';
import { Scene } from '../../../three/scene/index.js';

export async function movie(box, now) {
  const kind = box.dataset.live,
    my = state.D;
  if (box.dataset.on || calm.matches) return;
  box.dataset.on = 1;
  const im = box.querySelector('img'),
    on = () => my === state.D && state.G && state.G.el.contains(box) && !$('p-album').hidden;
  try {
    let F = state.reel[kind];
    if (!F) {
      F = [];
      const fr = state.pages.find(p => p.live).frames[kind];
      await new Promise(r => setTimeout(r, now ? 0 : 350));
      for (const o of fr) {
        while (state.fl && on()) await new Promise(r => setTimeout(r, 120));
        if (!on()) return;
        const i = new Image();
        i.src = Scene.shot('front', 698, 450, o);
        await i.decode();
        F.push(i);
        await new Promise(r => setTimeout(r, 30));
      }
      if (my !== state.D) return;
      state.reel[kind] = F;
    }
    if (!on()) return;
    const c = document.createElement('canvas');
    c.width = 698;
    c.height = 450;
    const x = c.getContext('2d');
    box.append(c);
    const t0 = performance.now(),
      T = 2600,
      N = F.length;
    await new Promise(done => {
      const tick = t => {
        if (!on()) return done();
        const u = (t - t0) / T,
          k = cl(u < 0.12 ? 0 : (u - 0.12) / 0.88, 0, 1) * (N - 1),
          i = Math.floor(k);
        x.globalAlpha = 1;
        x.drawImage(F[i], 0, 0);
        if (F[i + 1]) {
          x.globalAlpha = k - i;
          x.drawImage(F[i + 1], 0, 0);
        }
        if (u < 1) requestAnimationFrame(tick);
        else done();
      };
      requestAnimationFrame(tick);
    });
    const a = c.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 350, fill: 'forwards' });
    await a.finished.catch(() => {});
    c.remove();
  } catch (e) {
    box.querySelectorAll('canvas').forEach(c => c.remove());
  } finally {
    delete box.dataset.on;
  }
}

export function rise() {
  state.born = true;
  if (calm.matches) return;
  st.classList.add('dawn');
  setTimeout(() => st.classList.remove('dawn'), 1700);
  const a = state.G.el.animate(
    [
      {
        opacity: 0,
        transform: `translateX(${shift(state.s)}px) perspective(1800px) translateY(160px) rotateX(58deg) scale(.7)`,
      },
      {
        opacity: 1,
        transform: `translateX(${shift(state.s)}px) perspective(1800px) translateY(0) rotateX(0) scale(1)`,
      },
    ],
    { duration: 1100, easing: 'cubic-bezier(.16,.8,.24,1)' },
  );
  alive();
  a.onfinish = () => ahead();
}
