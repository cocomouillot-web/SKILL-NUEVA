# Format: Escritorio de los 90 (90s computer desktop)

targets: mode=guidance motion=4.5 big=1.0 flat_level=1.5 flat_max=0.45 lines_s=7 helpers_s=0.3

These numbers are a starting guess from one test reel (the example in the kit). The tools report them and never fail on them. A desktop holds still while a window is read, so `flat` reads high even when every beat lands: judge the beats by eye. Code in this kit is written in long lines, so `lines_s` reads low next to paper.

**When to use.** Productivity, work, how the mind works, tech, common mistakes, everyday data, "your brain is like a computer" comparisons, light humour. It sells recognition and a smile. For an emotional story pick a warmer format.

**Look.** A 90s computer screen inside a beige monitor: a teal desktop with pixel icons, grey bevelled windows with navy title bars that zoom open from where they were clicked, a mouse cursor that moves and clicks, notepads that type, folders, alert boxes, copy and progress dialogs that crawl, a task switcher, bar and pie charts, cascading error boxes, a blue error screen and a taskbar with a ticking clock. Captions are a pale-yellow tooltip at the top where the words appear one by one; the key word of each phrase is selected (white on navy).

**Engine and kit.** canvas2d + `kits/formatos/escritorio-90/desk_kit.js` (`window.DK`). Read the header of `scenes/desk_kit.js` in the project: it lists every window, control, icon, the cursor and the captions. Each scene draws the whole frame from `back()` with `DK.stage(K, t, opts, (K, t) => { ... })`; the stage paints the desktop, taskbar and monitor, then the cursor, the captions and the transitions, so `reel.json` has `"captions": false`. A finished example (four scenes, pt-BR, "your brain only switches windows") is in `kits/formatos/escritorio-90/ejemplo/` with its `script.txt`: copy its `timeline.js` and `scenes/historia.js` into a project after `reel new` to see the whole pattern run.

**Rules.**
- The computer acts on the words: the cursor travels and clicks on the word (`DK.mouse(t, path)` with `'click'` points), the window opens from that click (`open`, `from`), a notepad types the sentence, a progress bar crawls while the voice says "slow", an alert pops with a sound on the twist. Never a still window with text read aloud.
- Cuts are computer transitions: `DK.trans(t, cuts, 'dim')` (the grey shutdown veil), `'black'` (screen off and on) or a crash screen (`DK.crash`) for a dramatic stop.
- Life between beats: the cursor drifts, the clock ticks, the hourglass spins, a progress bar moves, a music player plays. Give each scene at least one.
- Windows stack like a real desktop: the newest is active (navy title bar), the others turn grey. Up to five windows on screen; more is noise unless the chaos is the point (`DK.cascade`).
- Key content between y 470 and 1480, inside x 60..1020; the taskbar sits at y 1500-1590 and the monitor bezel below it.
- Generic everything: invented apps, file names and dialogs. No real operating system's logos, names, sounds or start button, no real program names.
- Numbers show with the reel's separators: `DK.fmt(1250)` gives "1.250" (pass `{lang: 'en'}` for "1,250"). Menus and dialogs are written in the reel's language.
- Each reel invents its own windows (the example opens a "Cérebro" window with one slot): the kit's controls and icons are a starting set, not the reel.

---
Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226
