/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Starter scene for the phone-chat format. It proves the kit runs with any script: every sentence becomes a bubble, alternating
// sides, karaoke-synced to the voice (sync: [firstWord, lastWord]); the narrator captions stay silent while a bubble says the words.
// It is a skeleton: write this story's own conversation (narrator lines as captions, messages as bubbles, media, a twist).
(() => {
  const msgs = [{ kind: 'day', t: 0 }];
  SENTENCES.forEach((s, k) => msgs.push({ from: k % 2 ? 'me' : 'them', sync: [s.i0, s.i1], typing: k % 2 ? 0 : 0.6, react: k === 1 ? { e: 'laugh', t: WORDS[s.i1].e + 0.2 } : undefined }));
  const last = SENTENCES[SENTENCES.length - 1];
  const tEnd = last ? WORDS[last.i1].e : 1;
  msgs.push({ from: SENTENCES.length % 2 ? 'me' : 'them', kind: 'sticker', e: 'shock', t: tEnd + 0.12, typing: 0 });
  const CH = CV.chat({ contact: { name: 'Ana', face: 'amiga' }, theme: 'lilas', msgs, enter: 0, shake: [tEnd + 0.15] });
  msgs.forEach(m => { if (m.t > 0.05 && m.kind !== 'day') cue(m.t, m.from === 'me' ? 'swoosh' : 'pop', -6); });
  SC.conversa = {
    noHeadline: () => true, noChrome: true,
    back(T, K, t) { CV.bg(K, t, { theme: 'lilas' }); CH.draw(K, t); },
    top(T, K, t) { CV.captions(K, t); },
  };
})();
