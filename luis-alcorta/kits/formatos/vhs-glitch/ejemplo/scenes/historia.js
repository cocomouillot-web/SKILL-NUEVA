/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// ═════════════ Example reel · "sua memória não é uma gravação" · three scenes on the vhs-glitch kit ═════════════
// Beats (every one on a word): a birthday on tape, PLAY, the kid blows the candles → PAUSE on "não", the picture freezes and jitters,
// tracking rolls → the tape REWINDS on the cut, plays again on "lembra" → REC on "regrava", a cassette rises into the shot on "fita" →
// the balloons turn blue and a sixth candle appears on "muda" / "detalhes", each with a glitch → two TVs switch on from static on
// "duas": the same party, different details (FITA A / FITA B) → on "diferentes" the second TV glitches into yet another version →
// on "certeza" both tapes freeze on PAUSE, each with a big check mark.
(() => {
  const W_ = (w, from, fb) => wordAt(w, from, 1, fb);
  const DATE = '28 NOV 1996';
  // ── this reel's own footage: the birthday, with the details memory rewrites ──
  function party(F, t, v = {}) {
    VH.room(F, 'festa', t, { wall: v.wall });
    VH.balloon(F, 380, 760, 1.1, v.b1 || VH.C.red, t + 0.5); VH.balloon(F, 760, 720, 1.2, v.b2 || VH.C.yellow, t + 1.5);
    VH.person(F, 820, 1500, 0.95, { shirt: v.mom || VH.C.purple, hair: '#3a2010', t, wave: v.wave ?? 0.6, look: -0.6, flip: true });
    VH.person(F, 360, 1330, 0.62, { shirt: v.kid || VH.C.blue, hair: '#5a3018', t, hat: v.hat || VH.C.pink, blow: v.blow || 0, lean: v.blow ? 8 : 0, look: 0.4 });
    F.fillStyle = '#e8e0d8'; F.fillRect(80, 1330, 920, 30); F.fillStyle = '#c84a4a'; F.fillRect(80, 1360, 920, 300);
    VH.cake(F, 560, 1340, 0.95, { candles: v.candles ?? 5, lit: v.lit ?? 1, t, col: v.cake || VH.C.pink });
    VH.gift(F, 920, 1330, 0.6, v.gift || VH.C.green);
  }

  // ═════════════ 01 · festa [0 → C1] ═════════════
  {
    const tMem = W_('memória', 0, 0.3), tNao = W_('não', 0, 0.9), tGra = W_('gravação', 0, 1.5);
    cue(0.02, 'click', -5); cue(tNao, 'thud', -5); cue(tGra, 'tick', -6);
    SC.festa = {
      noHeadline: () => true,
      back: (T, K, t) => VH.stage(K, t, { pause: tNao, tracking: t > tNao ? 0.6 : 0, glitch: Math.max(VH.hit(t, tNao, 0.15), VH.glitch(t, CUTS)), osd: { mode: t > tNao ? 'PAUSE' : 'PLAY', date: DATE, clock: '19:42', battery: true }, cam: { z: 1 + 0.06 * VH.prog(t, 0, C1) } }, (F, t) => {
        party(F, t, { blow: VH.prog(t, tMem, 0.4), lit: 1 - VH.prog(t, tMem + 0.5, 0.25) });
      }),
    };
  }

  // ═════════════ 02 · regrava [C1 → C2] ═════════════
  {
    const tLem = W_('lembra', C1, C1 + 0.9), tReg = W_('regrava', C1, C1 + 2.0), tFit = W_('fita', C1, C1 + 2.5), tMud = W_('muda', C1, C1 + 3.0), tDet = W_('detalhes', C1, C1 + 3.4), tAvi = W_('avisar', C1, C1 + 4.0);
    cue(C1 + 0.02, 'riser', -8); cue(tLem, 'click', -5); cue(tReg, 'ding', -6); cue(tFit, 'swoosh', -6); cue(tMud, 'impact', -6); cue(tDet, 'impact', -6); cue(tAvi, 'tick', -6);
    SC.regrava = {
      noHeadline: () => true,
      back: (T, K, t) => {
        const rew = t < tLem ? 1 : 0, rec = t >= tReg;
        const gl = Math.max(VH.glitch(t, CUTS), VH.hit(t, tMud, 0.22), VH.hit(t, tDet, 0.22), VH.hit(t, tAvi, 0.12) * 0.5);
        // while rewinding the footage runs backwards fast; then it plays again
        const ft = rew ? Math.max(0, C1 - (t - C1) * 4) : t;
        return VH.stage(K, ft, { rew, glitch: gl, tracking: rew * 0.5, osd: { mode: rew ? 'REW' : rec ? 'REC' : 'PLAY', date: DATE, clock: '19:42', counter: true, counterStart: 41 * 60 }, cam: { z: 1.04 } }, (F, ft) => {
          party(F, ft, { b1: t > tMud ? VH.C.blue : VH.C.red, b2: t > tMud ? VH.C.green : VH.C.yellow, candles: t > tDet ? 6 : 5, kid: t > tDet ? VH.C.orange : VH.C.blue, lit: 1 });
          const cu = VH.ease.oc(VH.prog(t, tFit - 0.1, 0.5));
          if (cu > 0) VH.cassette(F, 610, 2000 - 720 * cu, 0.72, { label: 'MEMÓRIA', rot: -6 + Math.sin(t * 1.3) * 2, col: VH.C.red });
        });
      },
    };
  }

  // ═════════════ 03 · duas [C2 → end] ═════════════
  {
    const tDua = W_('duas', C2, C2 + 0.5), tMes = W_('mesmo', C2, C2 + 1.4), tDif = W_('diferentes', C2, C2 + 2.6), tCer = W_('certeza', tDif, tDif + 1.5), END = DUR_END();
    cue(tDua, 'click', -4); cue(tDua + 0.25, 'click', -6); cue(tMes, 'tick', -6); cue(tDif, 'impact', -4); cue(tCer, 'stamp', -4);
    SC.duas = {
      noHeadline: () => true,
      back: (T, K, t) => VH.stage(K, t, { pause: t > tCer ? tCer : undefined, tracking: t > tCer ? 0.45 : 0, glitch: Math.max(VH.glitch(t, CUTS), VH.hit(t, tDif, 0.3), VH.hit(t, tCer, 0.15)), shake: 0.6, osd: { mode: t > tCer ? 'PAUSE' : 'PLAY', date: DATE, clock: '19:43' }, cam: { z: 1 + 0.05 * VH.prog(t, C2, END - C2) } }, (F, t) => {
        VH.room(F, 'sala', t, { light: 0.45, wall: '#a89878' });
        VH.plant(F, 120, 1500, 1.1);
        const tvs = [[600, 'FITA A', tDua, { b1: VH.C.red, b2: VH.C.yellow, kid: VH.C.blue, candles: 5 }], [1110, 'FITA B', tDua + 0.25, { b1: VH.C.blue, b2: VH.C.green, kid: VH.C.orange, candles: 6, wall: '#c8d8f0' }]];
        tvs.forEach(([y, label, t0, v], k) => {
          const on = VH.prog(t, t0, 0.35);
          VH.tv(F, 540, y, 620, 400, t, { label, on: 1 }, (F, w, h) => {
            F.save(); F.scale(w / 1080, w / 1080); F.translate(0, -560);
            const vv = k === 1 && t > tDif ? Object.assign({}, v, { b1: VH.C.purple, b2: VH.C.pink, kid: VH.C.green, cake: VH.C.cyan, candles: 7 }) : v;
            party(F, t, vv); F.restore();
            if (on < 1) { const r = VH.rng(Math.floor(t * 30) + k * 9); for (let i = 0; i < 260; i++) { F.fillStyle = r() < 0.5 ? '#ffffff' : '#202020'; F.globalAlpha = 1 - on; F.fillRect(r() * w, r() * h, 10, 5); } F.globalAlpha = 1; }
            if (t < t0) { F.fillStyle = '#0a0a0a'; F.fillRect(0, 0, w, h); }
            if (t >= tCer) { F.strokeStyle = '#30e050'; F.lineWidth = 30; F.lineCap = 'round'; F.beginPath(); F.moveTo(w * 0.36, h * 0.52); F.lineTo(w * 0.47, h * 0.66); F.lineTo(w * 0.68, h * 0.34); F.stroke(); }
          });
        });
      }),
    };
  }
})();
