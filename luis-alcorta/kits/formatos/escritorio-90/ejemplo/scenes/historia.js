/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// ═════════════ Example reel · "o cérebro só troca de janela" · four scenes on the escritorio-90 kit ═════════════
// Beats (every one on a word): the cursor opens a notepad on "acha" (it types a to-do list) → a folder on "várias" → a message box on
// "coisas" → a music player on "mesmo" → a spreadsheet on "tempo" → the "Cérebro" window opens on "cérebro": one slot only → the task
// switcher cycles on "troca", "uma", "outra" → a reload dialog crawls on "troca", the cursor turns into an hourglass → "Memória baixa"
// shakes in on "caro" → the day report: the clock races, a pie loses 40% on "40", the shutdown veil falls at the end.
(() => {
  const W_ = (w, from, fb) => wordAt(w, from, 1, fb);
  const TODO = 'TAREFAS DE HOJE\n- responder e-mails\n- relatório\n- ligar pro cliente\n- ...';

  // ═════════════ 01 · janelas [0 → C1] ═════════════
  {
    const tAch = W_('acha', 0, 0.4), tVar = W_('várias', 0, 1.0), tCoi = W_('coisas', 0, 1.5), tMes = W_('mesmo', 0, 2.0), tTem = W_('tempo', 0, 2.5);
    [tAch, tVar, tCoi, tMes, tTem].forEach((tt, i) => cue(tt, i % 2 ? 'pop' : 'click', -6));
    const path = [[0, 700, 1350], [tAch - 0.25, 130, 760], [tAch, 130, 760, 'click'], [tVar - 0.2, 130, 960], [tVar, 130, 960, 'click'], [tCoi - 0.2, 760, 1250], [tCoi, 760, 1250, 'click'], [tMes - 0.2, 900, 1380], [tMes, 900, 1380, 'click'], [tTem - 0.15, 400, 1300], [tTem, 400, 1300, 'click'], [C1, 560, 1000]];
    SC.janelas = {
      noHeadline: () => true,
      back: (T, K, t) => {
        const open = [tAch, tVar, tCoi, tMes, tTem].filter(x => t >= x).length;
        const tasks = [['tarefas.txt', 'text'], ['Trabalho', 'folderOpen'], ['Mensagens', 'chat'], ['Música', 'music'], ['Planilha', 'chart']].slice(0, open).map(([label, icon], i) => ({ label, icon, active: i === open - 1 }));
        return DK.stage(K, t, Object.assign({ tasks, iconSel: t > tVar ? 1 : t > tAch ? 1 : -1, cursor: DK.mouse(t, path) }, DK.trans(t, CUTS, 'dim')), (K, t) => {
          DK.notepad(K, 250, 450, 700, 470, TODO, Math.floor((t - tAch - 0.2) * 34), t, { title: 'tarefas.txt - Bloco de notas', open: DK.prog(t, tAch, 0.22), from: [130, 760], active: open === 1, size: 38 });
          DK.folder(K, 60, 720, 640, 470, [{ icon: 'doc', label: 'Relatório' }, { icon: 'chart', label: 'Vendas' }, { icon: 'image', label: 'Foto' }, { icon: 'mail', label: 'E-mails' }, { icon: 'box', label: 'Backup' }, { icon: 'note', label: 'Ideias' }], t, { title: 'Trabalho', open: DK.prog(t, tVar, 0.22), from: [130, 960], active: open === 2, reveal: DK.prog(t, tVar + 0.2, 0.5) });
          DK.dialog(K, 330, 880, 700, { kind: 'info', title: 'Mensagens', text: 'Você tem 3 mensagens novas.', buttons: ['Ler', 'Depois'], open: DK.prog(t, tCoi, 0.2), from: [760, 1250] });
          DK.win(K, 420, 1080, 600, 300, { title: 'Música', icon: 'music', open: DK.prog(t, tMes, 0.2), from: [900, 1380], active: open === 4, white: false }, (K, x, y, w, h) => {
            DK.icon(K, 'cd', x + 90, y + 40, 3); K.save(); K.translate(x + 90, y + 88); K.restore();
            DK.text(K, 'faixa_03.mid', x + 190, y + 60, 32, '#000', { weight: 600 }); DK.progress(K, x + 190, y + 110, w - 220, (t * 0.07) % 1, { h: 36 });
            ['◀◀', '▶', '■', '▶▶'].forEach((g, i) => DK.button(K, x + 190 + i * 92, y + 170, 80, 56, g, { size: 26, down: i === 1 }));
          });
          DK.win(K, 70, 1150, 560, 340, { title: 'Planilha', icon: 'chart', open: DK.prog(t, tTem, 0.2), from: [400, 1300], active: open === 5 }, (K, x, y, w, h) => DK.chart(K, x + 50, y + 30, w - 100, h - 100, [3, 5, 2, 6], DK.prog(t, tTem + 0.15, 0.5), { labels: ['S', 'T', 'Q', 'Q'], size: 26 }));
        });
      },
    };
  }

  // ═════════════ 02 · troca [C1 → C2] ═════════════
  {
    const tCer = W_('cérebro', C1, C1 + 0.4), tJan = W_('janelas', C1, C1 + 1.4), tTro = W_('troca', C1, C1 + 2.0), tUma = W_('uma', tTro, tTro + 0.5), tOut = W_('outra', tTro, tTro + 0.9);
    cue(tCer, 'ding', -5); cue(tJan, 'thud', -6); cue(tTro, 'tick', -5); cue(tUma, 'tick', -5); cue(tOut, 'tick', -5);
    const APPS = [{ icon: 'text', label: 'tarefas.txt' }, { icon: 'folderOpen', label: 'Trabalho' }, { icon: 'chat', label: 'Mensagens' }, { icon: 'music', label: 'Música' }, { icon: 'chart', label: 'Planilha' }];
    SC.troca = {
      noHeadline: () => true,
      back: (T, K, t) => {
        const sel = t < tUma ? 0 : t < tOut ? 1 : 2 + Math.floor((t - tOut) * 5) % 3;
        return DK.stage(K, t, Object.assign({ tasks: APPS.map((a, i) => ({ label: a.label, icon: a.icon, active: t > tTro && i === sel })), cursor: { x: 760, y: 1360, kind: 'arrow' } }, DK.trans(t, CUTS, 'dim')), (K, t) => {
          // the brain: one window, one slot
          DK.win(K, 90, 470, 900, 560, { title: 'Cérebro', icon: 'brain', open: DK.prog(t, tCer - 0.05, 0.22), from: [540, 1500], status: t > tJan ? 'Janelas abertas: 1 de 1' : 'Pronto', white: true }, (K, x, y, w, h) => {
            DK.icon(K, 'brain', x + 170, y + 70, 7 + 0.15 * Math.sin(t * 3));
            DK.text(K, 'Capacidade', x + 360, y + 110, 40, '#000', { weight: 700 });
            K.fillStyle = '#fff'; K.fillRect(x + 360, y + 160, 440, 120); DK.bevel(K, x + 360, y + 160, 440, 120, false, true);
            const cur = APPS[t > tTro ? sel : 0]; DK.icon(K, cur.icon, x + 430, y + 180, 2.5); DK.text(K, cur.label, x + 500, y + 220, 36, '#000', { weight: 600 });
            if (t > tJan) DK.text(K, '1 janela por vez', x + 360, y + 340, 40, '#e00000', { weight: 800 });
          });
          DK.switcher(K, APPS, sel, { y: 1110, open: DK.prog(t, tTro - 0.05, 0.12) });
        });
      },
    };
  }

  // ═════════════ 03 · custo [C2 → C3] ═════════════
  {
    const tTro = W_('troca', C2, C2 + 0.3), tCus = W_('custa', C2, C2 + 0.6), tCar = W_('caro', C2, C2 + 0.9);
    cue(tTro, 'click', -6); cue(tCar, 'impact', -4);
    SC.custo = {
      noHeadline: () => true,
      back: (T, K, t) => DK.stage(K, t, Object.assign({ tasks: [{ label: 'Mensagens', icon: 'chat', active: true }, { label: 'Planilha', icon: 'chart' }], cursor: { x: 700, y: 1250, kind: t > tTro ? 'wait' : 'arrow' } }, DK.trans(t, CUTS, 'dim')), (K, t) => {
        DK.copy(K, 110, 520, 860, t, tTro, 9, { title: 'Recarregando contexto...', label: 'onde_eu_estava.tmp', from_: 'Planilha', to_: 'Mensagens', left: 'Tempo restante: ' + Math.max(1, 23 - Math.floor((t - tTro) * 4)) + ' min', open: DK.prog(t, C2 + 0.02, 0.2), from: [540, 1500] });
        const sh = t > tCar && t < tCar + 0.4 ? 8 * (1 - (t - tCar) / 0.4) : 0;
        DK.dialog(K, 200, 1000, 700, { kind: 'warn', title: 'Atenção', text: 'Memória baixa. Feche alguns programas.', buttons: ['OK'], open: DK.prog(t, tCar - 0.05, 0.15), from: [700, 1250], shake: sh, t });
      }),
    };
  }

  // ═════════════ 04 · fim [C3 → end] ═════════════
  {
    const tFim = W_('fim', C3, C3 + 0.2), tPer = W_('perde', C3, C3 + 1.0), t40 = W_('40', C3, C3 + 1.5), tTem = W_('tempo', t40, t40 + 0.8), END = DUR_END();
    cue(tFim, 'click', -6); cue(t40, 'stamp', -3); cue(tTem, 'ding', -6);
    SC.fim = {
      noHeadline: () => true,
      back: (T, K, t) => DK.stage(K, t, Object.assign({ wall: 'teal', tasks: [{ label: 'Relatório', icon: 'chart', active: true }], clock: t => { const m = Math.floor(9 * 60 + 9 * 60 * DK.prog(t, C3, END - C3 - 0.3)); return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; }, cursor: { x: 880, y: 1300 }, dim: Math.max(DK.trans(t, CUTS, 'dim').dim || 0, DK.prog(t, END - 0.35, 0.35)) }), (K, t) => {
        DK.win(K, 80, 470, 920, 960, { title: 'Relatório do dia', icon: 'chart', open: DK.prog(t, C3 + 0.02, 0.22), from: [540, 1500], status: 'Tempo total: 9 h' }, (K, x, y, w, h) => {
          DK.icon(K, 'clock', x + 90, y + 30, 2.5); DK.text(K, 'Para onde foi o seu dia', x + 170, y + 70, 40, '#000', { weight: 800 });
          const lost = t > t40 ? 40 : 0;
          DK.pie(K, x + w / 2, y + 420, 300, [{ v: 100 - lost, col: '#008080', label: lost ? '60%' : '' }, { v: lost || 0.001, col: '#e00000', label: lost ? '40%' : '', pop: true }], DK.prog(t, tFim, 0.6), { size: 56 });
          if (t > tPer) { K.fillStyle = '#e00000'; K.fillRect(x + 60, y + h - 140, 40, 40); DK.text(K, 'trocando de janela', x + 120, y + h - 120, 38, '#000', { weight: 700 }); K.fillStyle = '#008080'; K.fillRect(x + 60, y + h - 80, 40, 40); DK.text(K, 'trabalho de verdade', x + 120, y + h - 60, 38, '#000', { weight: 700 }); }
        });
      }),
    };
  }
})();
