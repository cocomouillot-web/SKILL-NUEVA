# Format: Planta técnica (blueprint)

targets: mode=guidance motion=2.0 big=0.1 flat_level=1.0 flat_max=0.6 lines_s=10 helpers_s=0.4

These numbers come from one test reel (a car engine, 19 s). Thin white lines on blue move few pixels, so `reel motion` reads this format as calm even when something draws on every word. The tools report the numbers and never fail on them: judge the frames.

**When to use.** How machines, buildings and inventions work, engineering, "what is inside" explanations, anything with parts that fit together.

**Look.** Deep blueprint-blue paper (uneven print, fibre, fold creases) with a white grid, a border with zone marks and a title block. Every line is near-white and draws itself with a glowing pen tip: outlines, centre lines, hatching on cut faces, dimension lines, numbered callouts. Physical drafting tools (compass, ruler, set square) lie on the sheet and the compass draws arcs. One accent, correction-pencil orange, marks the focus only. Captions are white stencil lettering inside a framed label tagged "NOTA 0N"; the key word turns orange with a dimension-line underline.

**Engine and kit.** canvas2d + `kits/formatos/planta/blueprint_kit.js` (`window.BP`). Read the header of `scenes/blueprint_kit.js` in the project: it lists the paper, the line engine, annotation, tools, parts and captions. Draw on K. Captions come from `BP.captions(K, t)` in each scene's `top()`, so `reel.json` has `"captions": false`; the engine's phrases still drive them, so `PHRASES` in timeline.js (with `{swap: {idx: 'text'}}` for digits) sets the emphasis.

**How a scene is built.**
- `back`: `BP.bg(K, t, { title, sheet: '2/3', scale })`. The first scene passes `drawIn: 0` so the grid sweeps in. Keep the title block text short (it sits under the Instagram UI, as texture).
- `draw`: the reel's own machine, drawn as line art with `BP.stroke` / `BP.rect` / `BP.circle` / `BP.path` and progress `BP.prog(t, wordTime, dur)`. Outline first, then `BP.fill` (pale solid) and `BP.hatch` (cut faces). Put the parts of this reel's machine in a `scenes/<topic>.js` helper (the test reel has `motor.js`: plug, piston, rod, crank, cylinder).
- Each stressed word adds or changes one thing: a part draws in, a callout balloon pops with its number, a dimension grows, a part slides apart (`BP.explode`) or snaps back, a mechanism starts turning. Turning parts are pure functions of t (`phaseAt` for a speed that ramps up).
- `top`: `BP.captions(K, t)`, then `BP.sheetIn(K, t, nextCut)` in the outgoing scene: a fresh sheet slides over the frame so the cut lands on clean paper. `BP.scan` is a copier light for a reveal.

**Rules.**
- White is the drawing, orange is the focus. Never colour a whole drawing orange; move the accent to the newest part.
- Lines draw, they don't pop. Text and numbers type or wipe in. Things that move are mechanical: they slide, rotate, compress; they don't bounce like cartoons (a short spring on a stamp or a balloon is fine).
- No shading, no gradients on parts, no photos. A real machine is simplified, never a brand's product or logo.
- Labels on the drawing are short (one word, in the reel's language) and at least 34 px; numbers go in mono (`BP.mono`, `BP.dim`, `BP.counter`).
- Key content between scene y 480 and 1450 and inside x 90..990. Captions sit at screen y 170-430: start the drawing below about scene y 480.
- Cut every 4-7 s on a new sheet (`BP.sheetIn`). A sheet can keep building for several sentences: that is the format's rhythm.

---
Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226
