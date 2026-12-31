/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// ═════════════ Example reel · "o site não guarda a sua senha" · four scenes on the hacker kit ═════════════
// Beats: login window opens on frame 0, the password types itself on "digita" → the site's server prints on "site" → NÃO slams on
// "não" · senha → hash() → fingerprint hex, an ASCII fingerprint prints on "impressão" and gets scanned on "digital" · two hashes
// compared character by character, bar fills, ACESSO LIBERADO on "acesso" · "cat senhas.txt" → file not found on "sabe".
(() => {
  const G = t => HK.cut(t, CUTS);
  const W_ = (w, from, fb) => wordAt(w, from, 1, fb);
  const HASH = '9f2c41a7d03be81a';

  // ═════════════ 01 · login [0 → C1] ═════════════
  {
    const S1 = C1, tDig = W_('digit', 0, 0.8), tSite = W_('site', 0, 2.3), tNao = W_('não', 0, 2.7), tGua = W_('guard', 0, 3.0);
    cue(0.02, 'click', -4); cue(tDig, 'type', -4); cue(tSite, 'tick', -4); cue(tNao, 'stamp', -2); cue(tGua, 'thud', -6);
    SC.login = {
      noHeadline: () => true,
      back: (T, K, t) => HK.stage(K, t, { rain: 0.25, glitch: G(t) + HK.spike(t, 0, 0.2) + HK.spike(t, tNao, 0.18) * 0.6, label: 'login', cam: { z: 1 + 0.03 * Math.min(1, t / S1) + HK.kick(t, [tDig, tSite, tNao]), x: Math.sin(t * 0.8) * 10 } }, S => {
        const win = HK.window(S, 70, 420, 940, 420, t, { t0: -0.12, title: 'entrar' });
        if (win.p >= 1) {
          HK.text(S, 'usuario:', win.x, win.y + 50, 44, { col: HK.dim });
          HK.type(S, 'ana', win.x + 230, win.y + 50, 44, t, 0.25, { cps: 18 });
          HK.text(S, 'senha:', win.x, win.y + 140, 44, { col: HK.dim });
          const n = Math.max(0, Math.min(10, Math.floor((t - tDig) * 9)));
          HK.text(S, '*'.repeat(n), win.x + 230, win.y + 150, 52);
          if (t > tDig && n < 10) HK.cursor(S, win.x + 230 + n * HK.cw(52), win.y + 140, 44, t, { solid: true });
          const ok = t > tSite - 0.2;
          HK.text(S, ok ? '[ enviar ]' : '[ enviar ]', win.x + win.w, win.y + 250, 40, { align: 'right', inverse: ok && t < tSite + 0.25 });
        }
        // the site: a server prints itself, the password travels to it
        HK.art(S, 'server', 90, 930, 430, 470, { t, cell: 17, reveal: HK.ease(t, 0.3, 0.9), col: t > tSite ? HK.ink : HK.dim });
        if (t < tSite) HK.log(S, 600, 960, 400, 9, t, { seed: 7, size: 22 });
        if (t > tSite) HK.text(S, '[ site ]', 305, 1430, 34, { align: 'center', col: HK.dim });
        const a = { x: 600, y: 940, w: 360, h: 100, cx: 780, cy: 990 }, b = { x: 230, y: 960, w: 150, h: 60, cx: 305, cy: 990 };
        if (t > tSite) { HK.node(S, a.cx, a.cy, '**********', t, { t0: tSite, size: 34 }); HK.link(S, a, b, t, { t0: tSite + 0.1, packets: 2, speed: 1.6 }); }
        // NÃO guarda: the senhas file gets crossed out
        HK.art(S, 'file', 640, 1100, 300, 300, { t, cell: 15, reveal: HK.ease(t, tNao - 0.15, 0.3) });
        if (t > tGua - 0.1) HK.art(S, 'cross', 600, 1080, 380, 340, { t, cell: 15, col: HK.C.red, reveal: HK.ease(t, tGua - 0.1, 0.25) });
        HK.stamp(S, 790, 1420, 'NÃO', t, tNao, { col: HK.C.red, size: 92 });
      }),
    };
  }

  // ═════════════ 02 · hash [C1 → C2] ═════════════
  {
    const S0 = C1, S1 = C2, tHash = W_('hash', S0, S0 + 1.0), tImp = W_('impress', S0, S0 + 1.8), tDig = W_('digital', S0, S0 + 2.4);
    cue(S0 + 0.1, 'pop', -6); cue(tHash, 'click', -2); cue(tHash + 0.4, 'type', -6); cue(tImp, 'riser', -8); cue(tDig, 'ding', -6);
    SC.hash = {
      noHeadline: () => true,
      back: (T, K, t) => HK.stage(K, t, { grid: 1, glitch: G(t), label: 'hash', rain: 0.3, cam: { z: 1.04 - 0.04 * HK.ease(t, S0, 0.6) + HK.kick(t, [tHash, tImp, tDig]), x: Math.sin(t * 0.7) * 12, y: -40 * HK.ease(t, tImp, 0.8) } }, S => {
        const n1 = HK.node(S, 290, 520, 'senha', t, { t0: S0 + 0.05, size: 46 });
        const n2 = HK.node(S, 290, 780, 'hash( )', t, { t0: tHash - 0.1, size: 46, hot: t > tHash + 0.15 && t < tHash + 0.5 });
        HK.link(S, n1, n2, t, { t0: tHash - 0.25, packets: 2 });
        // the output: 16 hex characters, decrypting into place
        if (t > tHash + 0.3) {
          const bx = 560, by = 700;
          HK.box(S, bx, by, 450, 160, { col: HK.ink });
          HK.text(S, 'resultado:', bx + 24, by + 38, 30, { col: HK.dim });
          HK.text(S, HK.scramble(HASH, t, tHash + 0.3, 0.7, 4), bx + 24, by + 104, 42, { col: HK.C.white });
          HK.link(S, n2, { x: bx, y: by, w: 450, h: 160, cx: bx + 225, cy: by + 80 }, t, { t0: tHash + 0.2, packets: 2 });
        }
        // the fingerprint: prints on "impressão", gets scanned on "digital"
        HK.art(S, 'fingerprint', 170, 1010, 740, 500, { t, cell: 15, reveal: HK.ease(t, tImp - 0.1, 0.6), scan: t > tDig });
        HK.meter(S, 560, 900, 450, 90, 1, t, { kind: 'bars', n: 24 });
        if (t > tDig) HK.text(S, `id: ${HASH.slice(0, 8)}…`, 540, 1520, 36, { align: 'center', col: HK.dim });
      }),
    };
  }

  // ═════════════ 03 · compara [C2 → C3] ═════════════
  {
    const S0 = C2, S1 = C3, tCmp = W_('compar', S0, S0 + 1.1), tImp = W_('impress', S0, S0 + 1.9), tBat = W_('bater', S0, S0 + 3.1), tAce = W_('acess', S0, S0 + 3.7);
    cue(tCmp, 'type', -6); cue(tBat, 'ding', -4); cue(tAce, 'impact', -3);
    SC.compara = {
      noHeadline: () => true,
      back: (T, K, t) => HK.stage(K, t, { rain: t > tAce ? 0.6 : 0.15, glitch: G(t) + HK.spike(t, tAce, 0.2), label: 'login', cam: { z: 1 + HK.kick(t, [tCmp, tBat, tAce], 0.04), x: Math.sin(t * 0.7) * 10 } }, S => {
        const win = HK.window(S, 70, 420, 940, 470, t, { t0: S0 + 0.02, title: 'verificar' });
        if (win.p >= 1) {
          HK.text(S, 'salvo:', win.x, win.y + 50, 40, { col: HK.dim });
          HK.text(S, HASH, win.x + 200, win.y + 50, 44, { col: HK.C.white });
          HK.text(S, 'agora:', win.x, win.y + 140, 40, { col: HK.dim });
          HK.type(S, HASH, win.x + 200, win.y + 140, 44, t, tCmp - 0.1, { cps: 22, col: HK.C.white });
          // the comparison cursor walks along both strings
          const k = Math.floor(Math.min(16, Math.max(0, (t - tImp) / Math.max(0.3, tBat - tImp) * 16)));
          const cw = HK.cw(44);
          for (let i = 0; i < k; i++) { S.fillStyle = HK.rgba(HK.ink, 0.25); S.fillRect(win.x + 200 + i * cw, win.y + 18, cw - 2, 152); }
          if (k > 0 && k < 16) { S.fillStyle = HK.ink; S.fillRect(win.x + 200 + k * cw, win.y + 14, 4, 160); }
          HK.progress(S, win.x, win.y + 230, win.w, Math.min(1, Math.max(0, (t - tImp) / Math.max(0.3, tBat - tImp))), { label: 'comparando', t });
        }
        HK.art(S, t > tAce ? 'unlock' : 'lock', 340, 900, 400, 360, { t, cell: 17, col: t > tBat ? HK.ink : HK.dim });
        if (t < tAce) HK.log(S, 90, 1290, 900, 6, t, { seed: 11, size: 24, speed: 9 });
        HK.alert(S, 540, 1360, 900, 240, 'ACESSO LIBERADO', t, tAce, { kind: 'ok', size: 72, sub: 'as impressões batem' });
      }),
    };
  }

  // ═════════════ 04 · segredo [C3 → end] ═════════════
  {
    const S0 = C3, tSite = W_('site', S0, S0 + 1.3), tSabe = W_('sabe', S0, S0 + 1.7), tSua = W_('sua', S0, S0 + 2.3);
    cue(S0 + 0.3, 'type', -6); cue(tSabe, 'stamp', -3);
    SC.segredo = {
      noHeadline: () => true,
      back: (T, K, t) => HK.stage(K, t, { rain: 0.5, glitch: G(t) + HK.spike(t, tSabe, 0.2) * 0.7, label: 'site', cam: { z: 1.0 + 0.05 * HK.ease(t, S0, DUR_END() - S0) + HK.kick(t, [tSite, tSabe]), x: Math.sin(t * 0.8) * 10 } }, S => {
        const win = HK.window(S, 70, 420, 940, 400, t, { t0: S0 + 0.02, title: 'servidor' });
        if (win.p >= 1) HK.lines(S, win.x, win.y, [
          { s: 'cat senhas.txt', t0: S0 + 0.2, prompt: '$ ', cps: 24 },
          { s: 'erro: arquivo não existe', t0: tSabe, col: HK.C.red, cps: 40 },
          { s: 'só hashes guardados.', t0: tSua, col: HK.dim, cps: 40 },
        ], t, { size: 40 });
        HK.art(S, 'server', 120, 900, 400, 470, { t, cell: 17, reveal: HK.ease(t, tSite - 0.2, 0.4) });
        HK.art(S, 'eye', 560, 960, 420, 300, { t, cell: 16, reveal: HK.ease(t, tSite, 0.4) });
        if (t > tSabe) HK.art(S, 'cross', 600, 930, 340, 360, { t, cell: 16, col: HK.C.red, reveal: HK.ease(t, tSabe, 0.25) });
        HK.stamp(S, 770, 1370, '???', t, tSabe + 0.05, { col: HK.C.amber, size: 80, rot: 3 });
      }),
    };
  }
})();
