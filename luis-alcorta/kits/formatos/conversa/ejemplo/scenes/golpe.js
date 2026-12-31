/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// conversa test: "Minha mãe recebeu essa mensagem: Oi mãe, troquei de número..." The scammer vanishes when mom asks the dog's name.
(() => {
  const { cl, oc, ob, io, spr } = CV.u;
  const ME = 'me', THEM = 'them';
  const CONTACT = { name: 'Número novo', face: 'anon' };
  // ═════════════ 01 · TELA (lock screen) [0 → C_CHAT] ═════════════
  const T_NOTE = wi(5) - 0.15;
  CV.syncedRanges.push([5, 9]);                      // the notification says these words: no caption
  cue(T_NOTE, 'ding', -2);
  const LOCK = CV.chat({ contact: CONTACT, msgs: [], enter: 0, buzz: [T_NOTE + 0.05] });
  SC.tela = {
    noHeadline: () => true, noChrome: true,
    back(T, K, t) {
      CV.bg(K, t, { theme: 'lilas', emojis: ['think', 'eyes', 'warn'] });
      const z = 1 + 0.06 * io(t / 2) + 0.2 * io((t - T_NOTE - 0.15) / 0.9) + 0.3 * io((t - (C_CHAT - 0.45)) / 0.45);
      K.save(); K.translate(540, 880); K.scale(z, z); K.translate(-540, -880);
      LOCK.draw(K, t, { lock: { clock: '21:14', date: 'terça-feira, 12 de março', notes: [{ t0: T_NOTE, name: CONTACT.name, face: 'anon', text: 'Oi mãe, troquei de número.' }] } });
      K.restore();
    },
    top(T, K, t) { CV.captions(K, t); CV.flash(K, t, C_CHAT - 0.12, 0.55); },
  };

  // ═════════════ 02 · CHAT [C_CHAT → end] ═════════════
  const T_PAY = wi(29) - 0.05, T_DOG = wiE(43) - 0.05, T_GONE = wi(45), T_DEL = wi(46);
  const T_STAMP = T_DEL + 0.75, T_STK = T_DEL + 1.25;
  const msgs = [
    { kind: 'day', t: 0 },
    { from: THEM, t: 0, text: 'Oi mãe, troquei de número.', typing: 0 },              // 1 (already there when the chat opens)
    { from: ME, sync: [12, 13] },                                                     // 2 Quem é?
    { from: THEM, sync: [14, 17], typing: 0.5, react: { e: 'eyes', t: wiE(17) + 0.15 } }, // 3 Sou eu, seu filho.
    { from: THEM, sync: [18, 22] },                                                   // 4 Preciso de um favor urgente.
    { from: THEM, sync: [23, 31], typing: 0.5 },                                      // 5 Pode me fazer uma transferência...
    { from: THEM, kind: 'pay', t: T_PAY, amount: 'R$ 1.500,00', typing: 0 },          // 6 transfer request card
    { from: ME, sync: [35, 43] },                                                     // 7 Claro, filho. Qual é o nome do nosso cachorro?
    { from: ME, kind: 'image', pic: 'dog', t: T_DOG },                                // 8 photo of the dog
    { from: THEM, kind: 'typing', t: T_DOG + 0.3, dur: 0.55 },                         // 9 he starts typing... and gives up
    { from: ME, kind: 'sticker', e: 'cool', t: T_STK },                               // 10
  ];
  const CH = CV.chat({ contact: CONTACT, theme: 'lilas', msgs,
    focus: [[wi(14) + 0.1, wi(18) - 0.25, 3, 1.14], [wi(23), T_PAY - 0.1, 5, 1.14], [T_PAY + 0.05, wi(32) - 0.2, 6, 1.24], [wi(37), wi(43) - 0.1, 7, 1.22]],
    shake: [wi(22), T_STAMP],
    deleted: [[T_DEL, 6], [T_DEL + 0.12, 5], [T_DEL + 0.24, 4], [T_DEL + 0.36, 3], [T_DEL + 0.48, 1]] });
  CH.msgs.forEach(m => { if (m.t > C_CHAT && m.kind !== 'day') cue(m.t, m.from === ME ? 'swoosh' : 'pop', -5); if (m.typeT0 != null && m.typeT0 > C_CHAT) cue(m.typeT0 + 0.05, 'type', -8); });
  cue(T_PAY, 'cash', -2); cue(wiE(17) + 0.15, 'pop', -4); cue(T_DEL, 'whoosh', -4); cue(T_STAMP, 'stamp', 0); cue(T_STK, 'pop', -2);
  SC.chat = {
    noHeadline: () => true, noChrome: true,
    back(T, K, t) {
      const alert = Math.max(cl(1 - Math.abs(t - wi(22) - 0.3) / 0.6), cl((t - T_STAMP) / 0.2) * 0.6);
      CV.bg(K, t, { theme: 'lilas', alert, emojis: t > T_DEL ? ['laugh', 'cool', 'skull'] : ['warn', 'money', 'think'] });
      const pop = 1 + 0.05 * Math.exp(-Math.max(0, t - C_CHAT) * 6) * Math.sin(Math.max(0, t - C_CHAT) * 18);
      K.save(); K.translate(540, 900); K.scale(pop, pop); K.translate(-540, -900);
      CH.draw(K, t, { offline: T_DOG + 0.9 });
      K.restore();
    },
    top(T, K, t) {
      CV.captions(K, t);
      CV.stamp(K, 'GOLPE', 540, 820, t, T_STAMP, { rot: -14, size: 150 });
    },
  };
})();
