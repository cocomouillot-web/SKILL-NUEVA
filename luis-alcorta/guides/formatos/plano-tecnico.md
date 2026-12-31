# Format: Plano técnico (technical drawing, digital)

targets: mode=guidance motion=1.8 big=0.3 flat_level=1.0 flat_max=0.75 lines_s=8 helpers_s=0.8

These numbers come from one test reel (a pin-tumbler lock, 21 s). Thin white lines on blue move few pixels, so `reel motion` reads this format as calm even when something draws on every word. The tools report the numbers and never fail on them: judge the frames.

**When to use.** How an object is made and why it works: locks, valves, hinges, tools, small machines, product design, "what is inside" and "why this shape", exact measurements. Pick it over `planta` when the object is a single part or a small assembly you want to TURN in 3D, project into views and cut open; `planta` is the paper blueprint with drafting tools and a title block.

**Look.** Flat cobalt blue (no paper texture) with a fine grid and a dot grid, a thin sheet frame with a live X/Y coordinate readout and a small axis triad. Everything is near-white line art that draws itself with a glowing tip. A real 3D wireframe: parts turn in space, hidden edges dashed and dim, faces barely tinted. One accent, signal yellow, is the "selected" colour: the newest part, its selection box with grips, the cut face, the key word of the caption. Captions are white Space Grotesk, left aligned, the key word inside a yellow selection box with corner grips; a small mono "CAMADA 0N · time" tag sits above.

**Engine and kit.** canvas2d + `kits/formatos/plano-tecnico/cad_kit.js` (`window.PT`). Read the header of `scenes/cad_kit.js` in the project: sheet, lines, 3D meshes and cameras, views, cuts, annotation, captions. Draw on K. Captions come from `PT.captions(K, t)` in each scene's `top()`, so `reel.json` has `"captions": false`; the engine's phrases still drive them, so `PHRASES` in timeline.js (with `{swap: {idx: 'text'}}` for digits) sets the emphasis.

**How a scene is built.**
- `back`: `PT.bg(K, t, { title, code, sheet: '2/4', scale: '2:1', cursor })`. The first scene passes `drawIn: 0` so the grid sweeps in. `cursor` (a point or `t => [x, y]`) drives the coordinate readout; pass the focus.
- Model the reel's object ONCE as parts in a `scenes/<topic>.js` helper: `PT.box`, `PT.cyl`, `PT.tube`, `PT.cone`, `PT.lathe` (turned parts), `PT.extrude` (any outline: keys, brackets, gears), each part `{ mesh, at, rot, accent }`. The test reel's `fechadura.js` builds the lock body (extruded figure-8 outline), plug, pins and key.
- `draw`: `PT.model(K, parts, PT.cam({ yaw, pitch, s, cx, cy, persp }), p)` with the camera turning slowly (yaw is a function of t). The same parts give `PT.views` (front, top, side with projection lines) and `PT.cut` (a cutting plane that slices the mesh and hatches the real cut face). A 2D section (pins, springs, a key riding them) is drawn with `PT.poly / PT.rect / PT.hatch / PT.stroke`.
- Each stressed word adds or changes one thing: a part draws in or slides (`PT.explode`), a dimension draws and its number counts up (`PT.dim`), a numbered leader pops (`PT.leader`), the part gets selected (`PT.select` + `accent: true`), the cursor clicks (`PT.cursor(..., { press: t - tWord })`), the cutting plane sweeps, the model turns to face a view (`PT.turn`), a mechanism moves (a key slides in and the pins ride it: pure functions of t).
- `top`: `PT.captions(K, t)`, then `PT.wipeOut(K, t, nextCut)` in the outgoing scene: a clean sheet sweeps across with a white scan edge and coordinate ticks.

**Rules.**
- White is the drawing, yellow is the selection. Never colour a whole drawing yellow; move the accent to the newest part.
- Lines draw, they don't pop. Numbers count while their dimension draws. Things that move are mechanical: slide, rotate, rise; no cartoon bounce.
- Real objects are simplified and generic: no brand shapes, logos or product names. Labels short (one word, in the reel's language), at least 26 px; numbers in mono with the reel's decimal comma (`PT.num`).
- Key content between scene y 450 and 1500 and inside x 90..990. Captions sit at screen y 190-430 (scene y ≤ 300): the drawing can start at scene y ≈ 450.
- Cut every 4-7 s with `PT.wipeOut`. A sheet keeps building for several sentences: that is the rhythm. A zoom-in detail (`cam` z up to 2.2 + `PT.detail`) is a good last beat.
- Keep the 3D model to ≤ 20 parts (each part's edges are computed every frame).

---
Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226
