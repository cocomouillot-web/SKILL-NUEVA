# Format: Synthwave (80s neon horizon)

targets: mode=guidance motion=6.0 big=0.6 flat_level=2.0 flat_max=0.1 lines_s=7 helpers_s=0.3

These numbers are a starting guess from one test reel (the example in the kit). The tools report them and never fail on them. The grid never stops moving, so `motion` reads high in every reel of this format: judge the beats by eye, not by that number. Code in this kit is written in long lines, so `lines_s` reads low next to paper.

**When to use.** Tech, the future, then-and-now comparisons, huge numbers, records, nostalgia. It sells speed and wonder. For a slow, intimate story pick a calmer format.

**Look.** An 80s retro-future: a magenta grid racing to the horizon under a striped sun, wireframe mountains, palm silhouettes and stars. Chrome lettering with extrusion and a passing shine, glowing wireframe solids, neon line icons, a generic sports car seen from behind, glass panels with neon corners, a CRT monitor. Pink, cyan, purple and sunset orange on deep violet. Captions are italic block capitals with a pink glow that slide in word by word; the key word of each phrase is chrome.

**Engine and kit.** canvas2d + `kits/formatos/synthwave/synth_kit.js` (`window.SY`). Read the header of `scenes/synth_kit.js` in the project: it lists every primitive, prop, option and the captions. Each scene draws the whole frame from `back()` in screen space with `SY.stage(K, t, opts, (c, t) => { ... })`; the stage paints the sky, sun, mountains and grid, adds bloom from every glowing primitive and draws the captions, so `reel.json` has `"captions": false`. A finished example (four scenes, pt-BR, "your phone vs the computer that went to the Moon") is in `kits/formatos/synthwave/ejemplo/` with its `script.txt`: copy its `timeline.js` and `scenes/historia.js` into a project after `reel new` to see the whole pattern run.

**Rules.**
- Things power on or fly in from the horizon; they don't just appear. Neon flickers on (`SY.flick`) on its word, wireframes draw their edges in (`reveal`), chrome pops with a shine (`pop`, `shine`), a laser line opens a panel. Cuts are a grid warp (`SY.warp(t, cuts)` as stage `warp`): speed streaks and a pink flash.
- Life between beats comes free (the grid, the sun stripes, the stars); add one more per scene: a rotating wireframe, the car, a camera drift.
- One chrome word per beat. Chrome is the loudest thing on screen; two chrome words at once fight. Big chrome at most 2-3 words, at least 120 px.
- Key content between y 470 and 1480, inside x 60..1020. The horizon sits at y 1180 by default; heroes sit above or on it. Keep dark panels (`SY.panel`) behind data so it reads over the sun.
- Generic everything: invented car, invented screens, no real brands, games, films or logos. The car is a silhouette, not a model anyone can name.
- Numbers show with the reel's separators: `SY.fmt(1250)` gives "1.250" (pass `{lang: 'en'}` for "1,250"). Money: compare and tell, never advise.
- Each reel invents its own props (the example draws a phone and a cat face for its story): the kit's icons and solids are a starting set, not the reel.

---
Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226
