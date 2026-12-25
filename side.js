/* Боковая панель складывается гармошкой в ленту у правого края. Состояние хранится отдельно для каждого раздела. */
(() => {
const KEY = 'garderob-side', calm = matchMedia('(prefers-reduced-motion:reduce)'); let mem = {}; try { mem = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch (e) {} }, N = 4, ez = x => x < .5 ? 4 * x * x * x : 1 - (2 - 2 * x) ** 3 / 2;
const btn = (c, h, t) => { const b = document.createElement('button'); b.className = c; b.innerHTML = h; b.title = t; b.setAttribute('aria-label', t); return b; };
document.querySelectorAll('.app>.side').forEach(side => {
  const app = side.parentElement, name = side.getAttribute('aria-label'), id = app.id; if (id === 'p-album') return; let busy = null;
  const hide = btn('fold', '<i><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg></i>', 'Свернуть панель: ' + name), open = btn('ribn', `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 5-7 7 7 7"/></svg><span>${name}</span>`, 'Открыть панель: ' + name); app.append(hide, open);
  const ping = () => { open.classList.remove('ping'); void open.offsetWidth; open.classList.add('ping'); };
  /* k: 0 развернута, 1 сложена. Полосы - копии панели, соседние повернуты навстречу. */
  function strips() { const W = side.offsetWidth, w = W / N, top = side.scrollTop, a = document.createElement('div'); a.className = 'acc'; const L = [...Array(N)].map((_, i) => { const d = document.createElement('div'), c = side.cloneNode(true); d.style.width = w + .6 + 'px'; c.style.left = -i * w + 'px'; c.setAttribute('aria-hidden', true); c.inert = true; d.append(c); a.append(d); c.dataset.t = top; return d; });
    app.append(a); L.forEach(d => { d.firstChild.scrollTop = top; });
    return { a, set(k) { const th = k * 88 * Math.PI / 180, cw = w * Math.cos(th); let x = W - cw * N, z = 0; L.forEach((d, i) => { const s = i % 2 ? 1 : -1; d.style.transform = `translate3d(${x.toFixed(2)}px,0,${z.toFixed(2)}px) rotateY(${(s * k * 88).toFixed(2)}deg)`; d.style.setProperty('--d', (k * (i % 2 ? .62 : .3)).toFixed(3)); x += cw; z -= s * w * Math.sin(th); }); a.style.opacity = k > .9 ? (1 - k) * 10 : 1; } }; }
  function toggle(wide, fast) {
    if (busy) busy(); mem[id] = wide ? 1 : 0; const still = fast || calm.matches || innerWidth <= 760;
    if (still) { app.classList.toggle('wide', wide); return; }
    const had = document.activeElement === hide || document.activeElement === open; if (!wide) { app.classList.remove('wide'); } const S = strips(); if (wide) app.classList.add('wide'); else { app.classList.add('wide'); open.style.visibility = 'hidden'; } S.set(wide ? 0 : 1);
    if (had) (wide ? open : hide).focus({ preventScroll: true }); let raf = 0; const t0 = performance.now(), T = 620, done = () => { cancelAnimationFrame(raf); busy = null; S.a.remove(); open.style.visibility = ''; app.classList.toggle('wide', wide); if (wide) ping(); else if (had) hide.focus({ preventScroll: true }); }; busy = done;
    const tick = t => { const x = Math.max(0, Math.min(1, (t - t0) / T)), k = ez(x); S.set(wide ? k : 1 - k); if (x < 1) raf = requestAnimationFrame(tick); else done(); }; raf = requestAnimationFrame(tick);
  }
  hide.onclick = () => { toggle(true); save(); }; open.onclick = () => { toggle(false); save(); };
  if (mem[id]) toggle(true, true);
  const card = side.querySelector('#card'); if (card) new MutationObserver(() => { const h = card.querySelector('h2'), t = h && h.textContent.trim().replace(/^Материалы$/, ''), l = open.querySelector('span'); if (l.textContent !== (t || name)) { l.textContent = t || name; if (app.classList.contains('wide')) ping(); } }).observe(card, { childList: true, subtree: true, characterData: true });
});
})();
