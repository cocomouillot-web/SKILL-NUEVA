/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// "Você não esquece as coisas..." · test reel for the kinetic-typography format. Each sentence gets its own mode, colour and key words.
(() => {
  const S = i => SENTENCES[i] || { i0: 0, i1: Math.max(0, WORDS.length - 1) }, KS_ = i => (SENTENCES[i] ? SENTENCES[i].s : frac(i / 5)) - 0.08;
  const idx = (word, from = 0) => { for (let i = from; i < WORDS.length; i++) if (String(WORDS[i].w || '').toLowerCase().replace(/[^a-zà-ú-]/g, '') === word) return i; return -1; };
  const keys = (sent, ...ws) => ws.map(w => idx(w, S(sent).i0)).filter(i => i >= 0 && i <= S(sent).i1);
  SC.poster = KT.scene(S(0).i0, S(0).i1, { mode: 'stack', pal: 'ink', key: keys(0, 'memória'), n: '01 / 05' });
  SC.atencao = KT.scene(S(1).i0, S(1).i1, { mode: 'slam', pal: 'acid', key: keys(1, 'nunca', 'atenção'), n: '02 / 05' });
  SC.pilha = KT.scene(S(2).i0, S(2).i1, { mode: 'pile', pal: 'bone', key: keys(2, 'importante'), n: '03 / 05' });
  SC.tunel = KT.scene(S(3).i0, S(3).i1, { mode: 'tunnel', pal: 'ink', key: keys(3, 'três'), n: '04 / 05' });
  SC.pronto = KT.scene(S(4).i0, S(4).i1, { mode: 'stack', pal: 'acid', key: keys(4, 'pronto', 'importante'), n: '05 / 05' });
  KT.cutAt(KS_(1), { pal: 'acid' }); KT.cutAt(KS_(2), { pal: 'bone' }); KT.cutAt(KS_(3), { pal: 'ink' }); KT.cutAt(KS_(4), { pal: 'acid' });
})();
