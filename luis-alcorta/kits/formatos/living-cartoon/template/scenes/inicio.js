/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Starter scenes for the living-cartoon format. They prove the kit runs with any script: a wide room that pushes in on the
// character, then a reframe onto the sofa with a second character. They are a skeleton: invent this reel's own story, props and acting.
// Everything is drawn from back() through LV.stage. Captions and giant words come from the stage. Key content y 470..1400 (screen).
(() => {
  const a0 = 0, b0 = CUT_B, END = DUR_END();
  const A = LV.kw(a0, b0, 3), B = LV.kw(b0, END, 3);
  while (A.length < 2) A.push({ i: 0, t: a0 + 0.6 + A.length * 0.8, s: '' });
  while (B.length < 2) B.push({ i: 0, t: b0 + 0.6 + B.length * 0.8, s: '' });
  cue(0.02, 'pop', -6); A.forEach(k => cue(k.t, 'pop', -6)); B.forEach(k => cue(k.t, 'ding', -8));

  SC.sala = {
    noHeadline: () => true,
    back: (T, K, t) => {
      const cam = LV.shots(t, [[a0, LV.WIDE], [A[0].t, LV.face(430, 680, 1.9), 'snap'], [A[1].t, { x: 560, y: 900, z: 1.25 }, 'move']]);
      cam.z *= LV.kick(t, A.map(k => k.t));
      LV.stage(K, t, { cam, set: 'A', big: A.filter(k => k.s).map((k, j) => ({ t: k.t, t1: (A[j + 1] || { t: b0 - 0.1 }).t - 0.05, s: k.s })) }, A2 => {
        const mood = t > A[0].t ? 'wow' : 'smile';
        const g = LV.person(A2, 430, 1290, 1, { look: 'boy', t, pose: t > A[1].t ? 'shrug' : t > A[0].t ? 'armsUp' : 'wave', mood, talk: true, jump: Math.max(0, LV.wob(t, A[0].t, 2, 5)) * 40 });
        if (t > A[0].t) LV.icon(A2, 'exclaim', g.head.x + 170, g.head.y - 80, Math.min(1, LV.pop(t, A[0].t)), LV.C.yellow);
        LV.sparkles(A2, g.head.x, g.head.y - 40, t, { r: 200 });
      });
    },
  };

  SC.sofa = {
    noHeadline: () => true,
    back: (T, K, t) => {
      const cam = LV.shots(t, [[b0, { x: 560, y: 1000, z: 1.15 }], [B[0].t, { x: 560, y: 980, z: 1.35 }, 'push'], [B[1].t, { x: 620, y: 960, z: 1.35 }, 'snap']]);
      LV.stage(K, t, { cam, set: 'B', big: B.filter(k => k.s).slice(-1).map(k => ({ t: k.t, s: k.s })) }, A2 => {
        LV.person(A2, 420, 1250, 1, { look: "boy", t, sit: 1, pose: 'hold', mood: 'smile', talk: true });
        LV.person(A2, 700, 1250, 1, { look: "girl", t, sit: 1, pose: t > B[1].t ? 'armsUp' : 'stand', mood: t > B[1].t ? 'laugh' : 'calm', seed: 3, glow: LV.win(t, B[1].t, null, 0.3) });
        LV.medal(A2, 560, 520, 70, 'heart', t, { t0: B[0].t });
      });
    },
  };
})();
