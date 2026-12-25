/* Отверстия тумбы */

/* Тумба */
export function drillNightstand({ by, J, conf, mini, dow, screw, anchor }) {
  // тумба
  {
    const g = c => by(c),
      nt = g('nt')[0],
      ns = g('ns'),
      nb = g('nb')[0],
      nz = g('nz')[0],
      nf = g('nf')[0],
      [a1, a2] = g('nds'),
      [pf, pb] = g('ndp'),
      db = g('ndb')[0];
    ns.forEach((n, i) => {
      const c = n.box[2] + 9,
        pl = i ? -19 : -709,
        dr = i ? -1 : 1,
        hs = i ? -1 : 1;
      mini(nt, n, [50, 482, c], 'y', -1, 'd', hs);
      dow(nt, n, [290, 482, c], 'y', -1);
      for (const x of [90, 250]) mini(n, nb, [x, 369, pl], 'd', dr, 'y', -1);
      for (const y of [405, 455]) dow(n, nz, [27, y, pl], 'd', dr);
    });
    for (const d of [-600, -128]) mini(nt, nz, [27, 482, d], 'y', -1, 'x', 1);
    for (const d of [-650, -364, -78]) conf(nb, nz, [27, 360, d], 'y', 1);
    for (const d of [-540, -364, -188]) anchor(nz, [36, 430, d], 'x', -1);
    for (const [q, d, dr] of [
      [a1, -696, 1],
      [a2, -32, -1],
    ]) {
      for (const h of [28, 68]) {
        conf(q, pf, [311, 389 + h, d], 'd', dr);
        conf(q, pb, [79, 389 + h, d], 'd', dr);
      }
      for (const x of [140, 250]) conf(q, db, [x, 398, d], 'd', dr);
    }
    for (const d of [-578, -150]) {
      conf(pf, db, [320, 398, d], 'x', -1);
      conf(pb, db, [70, 398, d], 'x', 1);
    }
    for (const d of [-560, -168]) for (const h of [35, 62]) screw(pf, nf, [302, 389 + h, d], 'x', 1);
    J('runner', [195, 429, -709], 'd', 1, 13, ns[0], a1);
    J('runner', [195, 429, -32], 'd', 1, 13, ns[1], a2);
  }
}
