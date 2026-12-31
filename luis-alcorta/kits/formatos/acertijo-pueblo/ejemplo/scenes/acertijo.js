/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// ═════════════ Example reel · "o jarro de 7 e o de 3" · acertijo-pueblo kit ═════════════
// Beats (all on words): frame 0 the headline "7 L + 3 L = 1 L?" slams in while Seu Bento waves · "dois" both jugs hop · "sete" / "três" the camera
// dives to the rim, he points and each jug hops with a coral glow · "marcas" rule 2, the camera pulls back · "exatamente" rule 1 · "fazer" Lia shrugs with a "?" bubble · "Pense" the square dims,
// "what you know" card and a 3-2-1 ring · "Pronto" cut: camera dives to the rim, rule 3 lights each verb as it is used ·
// "Enche" fill 7 · "Despeja" pour 7 → 3 (4 left, gauge shows "?" until "quatro") · "Esvazia" empty 3 · "Despeja" pour again ·
// "um litro" the 7 jug glows, stamp "1 LITRO!" · "Quatro passos" chip MÍNIMO 4 PASSOS, Lia cheers.
(() => {
  const W_ = (w, from, fb, nth = 1) => wordAt(w, from, nth, fb);
  const CUT = AP_CUT, END = DUR_END();
  const tDois = W_('dois', 0, 1.0), tSete = W_('sete', 0, 1.2), tTres = W_('três', tSete, 2.0), tMarcas = W_('marcas', 0, 3.0), tExato = W_('exatamente', 0, 4.0);
  const tFazer = W_('fazer', 0, 5.2), tPense = W_('pense', 0, 5.8), tPronto = W_('pronto', 0, CUT + 0.08);
  const tEnche = W_('enche', CUT, CUT + 0.5), tDesp1 = W_('despeja', CUT, tEnche + 1.4), tQuatro = W_('quatro', tDesp1, tDesp1 + 1.2);
  const tEsv = W_('esvazia', CUT, tDesp1 + 1.6), tDesp2 = W_('despeja', tEsv, tEsv + 1.4), tUm = W_('um', tDesp2, tDesp2 + 1.2);
  const tPassos = W_('quatro', tUm, tUm + 1.0);

  const P = AP.puzzle({ caps: [7, 3], xs: [370, 690], steps: [[tEnche, 'fill', 0], [tDesp1, 'pour', 0, 1], [tEsv, 'empty', 1], [tDesp2, 'pour', 0, 1]], dur: 0.95 });
  const RULES = [
    { t0: tExato, txt: 'EXATAMENTE 1 L' },
    { t0: tMarcas, txt: 'SEM MARCAS' },
    { t0: tPense - 0.1, wide: true, txt: [{ s: 'ENCHER', t0: tEnche }, { s: 'DESPEJAR', t0: tDesp1 }, { s: 'ESVAZIAR', t0: tEsv }] },
  ];
  [tMarcas, tExato].forEach(x => cue(x, 'pop', -5)); [tDois, tSete, tTres].forEach(x => cue(x, 'click', -6)); cue(tFazer, 'pop', -6);
  for (let k = 0; k < 3; k++) cue(tPense + 0.2 + k * ((tPronto - tPense - 0.2) / 3), 'tick', -3);
  cue(tUm, 'ding', -2); cue(tUm + 0.05, 'stamp', -4); cue(tPassos, 'cash', -6);
  kick(tUm + 0.05, 0.6, 0.4);

  const thinking = t => t >= tPense && t < tPronto;
  const dim = t => AP.win(t, tPense, tPronto - 0.05, 0.3, 0.2);

  // the two characters, reacting on their words
  function people(L, t, jp) {
    const S = P.at(t), a = S.act;
    // Lia (left): worried shrug on "fazer", thinks during the pause, reaches for the jug she is moving, cheers at the end
    let st = { t, mood: 'smile', look: t > tSete && t < tMarcas ? [t < tTres ? 0.9 : 1, 1] : [0.4, 0] };
    if (t > tFazer && t < tPense) st = { t, mood: 'worry', pose: 'shrug', look: [0.5, -0.3] };
    if (thinking(t)) st = { t, mood: 'think', pose: 'think', look: [0.6, -1] };
    if (t >= CUT) st = { t, mood: 'smile', look: [0.8, 0.4] };
    if (a && jp && jp[a.a] && Math.abs(jp[a.a].handle[0] - 300) < 230 && a.p > 0.08 && a.p < 0.92) st.handR = jp[a.a].handle, st.mood = 'grin';
    if (t >= tUm) st = { t, mood: t > tPassos ? 'grin' : 'wow', pose: t > tPassos ? 'cheer' : 'idle', look: [0.6, 0.2] };
    AP.kid(L, 215, 1218, 0.95, st);
    // Seu Bento (right): tells the riddle (mouth on the first sentences), holds his watch in the pause, proud at the end
    const talk = t < tFazer ? AP.talk(t, 0, 30) : 0;
    let sb = { t, mood: 'smile', talk, watch: true, look: [-0.6, 0.1] };
    if (t < tDois) sb.pose = 'wave', sb.watch = false;
    if (t > tSete - 0.1 && t < tMarcas) sb.pose = 'point', sb.point = [t < tTres ? 370 : 690, 1100], sb.watch = false;
    if (t > tExato && t < tFazer) sb.pose = 'point', sb.point = [530, 980], sb.watch = false;
    if (thinking(t)) sb = { t, mood: 'think', watch: true, look: [-0.5, -0.4] };
    if (t >= CUT) sb = { t, mood: t >= tUm ? 'proud' : 'smile', watch: t < tUm, pose: t >= tUm ? 'cheer' : 'idle', look: [-0.7, 0.3] };
    AP.elder(L, 872, 1218, 0.95, sb);
    if (t > tFazer && t < tPense + 0.2) AP.bubble(L, 290, 600, '?', { size: 60, k: AP.pop(t, tFazer) });
  }
  const front = (L, t) => {
    const hot = t => (t >= tSete && t < tSete + 0.7 ? [0] : t >= tTres && t < tTres + 0.7 ? [1] : t >= tUm ? [0] : []);
    const jp = AP.jugs(L, t, P, { hot, hop: [[0, tDois], [1, tDois + 0.12], [0, tSete], [1, tTres], [0, tMarcas], [1, tMarcas + 0.1]], hide: { 0: [tDesp1 + 0.6, tQuatro + 0.05] } });
    AP.cat(L, 880, 1730, 0.9, t);
    return jp;
  };

  const handles = t => {   // jug handle points at rest (characters are drawn before the jugs)
    return P.xs.map((x, i) => ({ handle: [x + 0.36 * P.heights[i], P.y - P.heights[i] * 0.62] })); };

  SC.problema = {
    noHeadline: () => true,
    back: (T, K, t) => AP.stage(K, t, {
      cam: (() => { const c = AP.shot(t, [[0, { cx: 540, cy: 1000, z: 1.16 }], [tSete - 0.15, { cx: 540, cy: 1120, z: 1.32, glide: 0.5 }], [tMarcas - 0.2, { cx: 540, cy: 1030, z: 1.1, glide: 1.2 }], [tPense, { cx: 540, cy: 1000, z: 1.12 }]]); c.z += AP.kick(t, [0.02, tFazer]); return c; })(),
      dim: dim(t),
      mid: (L, t) => people(L, t, handles(t)),
      hud: (K, t) => {
        AP.rules(K, t, RULES, { hot: t < tMarcas + 0.8 && t > tMarcas ? 1 : t > tExato && t < tExato + 0.8 ? 0 : -1 });
        AP.headline(K, t, 0, tSete - 0.3, '7 L + 3 L = 1 L?', 'seu Bento quer um litro', { y: 490 });
        AP.known(K, t, tPense, tPronto - 0.1, null, ['Jarros de 7 L e de 3 L', 'Nenhum tem marcas', 'Encher, esvaziar ou despejar', 'Exatamente 1 litro'], 'COMO CHEGAR A 1 L?', { y: 640 });
        AP.think(K, t, tPense + 0.2, 3, { dur: tPronto - tPense - 0.25, y: 1010 });
        if (t >= tPense) AP.meter(K, 900, 440, null, 1 - AP.clamp((t - tPense) / Math.max(0.5, tPronto - tPense)) * 0.5);
        AP.stepsAuto(K, t, P, { t0: 0.15 });
      },
    }, front),
  };
  SC.solucao = {
    noHeadline: () => true,
    back: (T, K, t) => AP.stage(K, t, {
      cam: (() => { const c = AP.shot(t, [[CUT, { cx: 540, cy: 1120, z: 1.32 }], [tEnche + 0.4, { cx: 530, cy: 1100, z: 1.24, glide: 1.0 }], [tUm, { cx: 540, cy: 1040, z: 1.12, glide: 0.5 }]]); c.z += AP.kick(t, [CUT + 0.02, tUm + 0.05], 0.05); return c; })(),
      mid: (L, t) => people(L, t, handles(t)),
      hud: (K, t) => {
        AP.rules(K, t, RULES, { hot: 2 });
        AP.badge(K, t, tUm + 0.05, '1 LITRO!', { y: 480 });
        if (t >= tPassos) AP.chip(K, 540, 600, 'MÍNIMO 4 PASSOS', { k: AP.pop(t, tPassos), glow: true });
        AP.stepsAuto(K, t, P, {});
      },
    }, front),
  };
})();
