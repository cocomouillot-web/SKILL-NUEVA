/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Starter scenes for the arcade-tarjetas format. They prove the kit runs with any script. They are a skeleton: invent this reel's own cards.
// Everything is drawn from back() in SCREEN space. Captions come from AC.stage (y 240-420). Keep cards between y 480 and 1500.
(() => {
  const b0 = CUT_B;
  // the n strongest words spoken in [t0, t1): numbers first, then the longest non-stop words, at least 0.35 s apart, in time order
  const kw = (t0, t1, n) => {
    const c = [];
    for (let i = 0; i < WORDS.length; i++) { const w = WORDS[i], k = cleanWord(i); if (w.s < t0 || w.s >= t1 - 0.15 || isStopWord(w.w) || (k.length < 4 && !/\d/.test(k))) continue; c.push({ i, t: w.s, s: k, sc: (/\d/.test(k) ? 100 : 0) + k.length }); }
    c.sort((a, b) => b.sc - a.sc || a.t - b.t); const out = [];
    for (const q of c) { if (out.length >= n) break; if (out.every(o => Math.abs(o.t - q.t) > 0.35)) out.push(q); }
    return out.sort((a, b) => a.t - b.t);
  };
  const A = kw(0, b0, 1), tTear = A[0] ? A[0].t : Math.max(0.6, b0 - 0.6);
  cue(0.1, 'pop', -6); cue(tTear, 'impact', -4);
  const fan = AC.fan(3, 540, 1060, { spread: 230, rotStep: 10 });
  SC.pacote = {
    noHeadline: () => true,
    back: (T, K, t) => AC.stage(K, t, { bg: 'arcade', rays: { y: 1000, a: 0.3 * AC.prog(t, tTear, 0.3) }, flash: AC.flash(t, [tTear]) }, (K, t) => {
      const s = AC.pop(t, 0.05) * 0.95;
      if (t < tTear + 0.5) AC.pack(K, 540, 1040 + (1 - Math.min(1, s)) * 300, s, t, { tear: AC.prog(t, tTear, 0.4), shake: AC.prog(t, tTear - 1.0, 1.0) * (t < tTear ? 1 : 0), glow: AC.prog(t, tTear, 0.3), label: A[0] ? A[0].s.toUpperCase() : 'PACOTE' });
      fan.forEach((p, i) => { const f = AC.fly(t, tTear + 0.15 + i * 0.08, 0.45, { x: 540, y: 900, rot: 0, s: 0.2 }, { x: p.x, y: p.y, rot: p.rot, s: 0.55 }); if (t > tTear + 0.15 + i * 0.08) AC.card(K, f.x, f.y, f.s, { flip: 0, rot: f.rot, t }); });
      AC.burst(K, 540, 760, t, tTear, AC.C.gold);
    }),
  };

  const R = kw(b0, DUR_END(), 3); const RAR = ['comum', 'rara', 'lendaria'];
  R.forEach((k, i) => cue(k.t, i === R.length - 1 ? 'shimmer' : 'swoosh', -5));
  SC.cartas = {
    noHeadline: () => true,
    back: (T, K, t) => {
      const cur = R.filter(k => t >= k.t).length - 1, k = R[Math.max(0, cur)];
      const rar = RAR[Math.min(RAR.length - 1, Math.max(0, cur) + (3 - R.length))] || 'comum', legend = rar === 'lendaria' && cur >= 0;
      return AC.stage(K, t, { bg: legend ? 'gold' : 'violet', rays: legend ? { y: 1000, a: 0.4 } : null, flash: AC.flash(t, R.map(q => q.t)) * (legend ? 1 : 0.5) }, (K, t) => {
        AC.row(Math.max(0, cur), 1640, { s: 0.24 }).forEach((p, i) => AC.card(K, p.x, p.y, p.s, { rarity: RAR[i] || 'comum', title: R[i].s, icon: 'star', t }));
        const fl = k ? AC.flipAt(t, k.t - 0.1, 0.45) : 0;
        AC.card(K, 540, 1000, 0.9 + 0.04 * Math.sin(t * 2), { flip: cur < 0 ? 0 : fl, tilt: Math.sin(t * 1.3) * 0.5, rarity: rar, title: k ? k.s : '', num: '#0' + (Math.max(0, cur) + 1), icon: ['bolt', 'star', 'crown'][Math.max(0, cur) % 3], text: k ? k.s : '', stat: { label: 'PODER', value: 60 + Math.max(0, cur) * 18 }, glow: legend ? 1 : 0.4, shine: k ? AC.prog(t, k.t + 0.3, 0.7) : 0, t });
        if (k) AC.burst(K, 540, 1000, t, k.t + 0.12, legend ? AC.C.gold : AC.C.cyan, { seed: cur + 3 });
      });
    },
  };
})();
