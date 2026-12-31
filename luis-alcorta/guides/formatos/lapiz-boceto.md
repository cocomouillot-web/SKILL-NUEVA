# Format: Boceto a lápiz (pencil sketch)

targets: mode=guidance motion=1.0 big=0.0 flat_level=0.6 flat_max=0.35 lines_s=5 helpers_s=0.2

Guidance only: these numbers come from one test reel (motion 1.2, flat 10 %). Graphite lines are fine and grey, so `reel motion` reads low while the drawing is being built; judge by the frames.

**When to use.** Process, learning, design, "how it's made", art and anatomy, any topic that benefits from seeing a drawing being constructed. It reads as an artist's sketchbook, where the notebook format (caderno) is a school notebook with pen and highlighter.

**Look.** A heavy drawing pad with a wire binding at the top and paper tooth. Every drawing starts as light blue construction lines that overshoot their ends, then graphite goes over them in two grainy passes. Shading is hatching and rubbed tone. A red pencil marks the key thing. A pink eraser rubs the page clean between sections and leaves crumbs. Captions are pencil capitals on faint blue guide lines; the key word in red pencil with a sketchy box.

**Engine and kit.** canvas2d + `kits/formatos/lapiz-boceto/sketch_kit.js` (`window.LB`). Read the header of `scenes/sketch_kit.js`: pencil primitives (stroke, line, ellipse, box, arrow, underline, hatch, tone), studies (`LB.cube`, `LB.sphere`), the wooden drawing mannequin (`LB.mannequin`, with per-part progress `pp`), tape, lettering and the eraser transition. Background: `LB.bg.page(K, t)`. Captions: `LB.captions(K, t)` in `top()`, `"captions": false`. Full example in `kits/formatos/lapiz-boceto/ejemplo/`.

**Rules.**
- Every drawing is built in two steps on its word: blue construction (the first 45 % of `p`), then graphite. Give drawings 0.6-1.2 s; they should feel drawn, not stamped.
- Graphite for everything; the red pencil only for the focus of the beat (an arrow, a circle, the key word). No colour fills, no gradients.
- Shade after drawing: `LB.hatch` and `LB.tone` come in a beat later, on the word that says "shade", "depth", "weight".
- Margin notes (`LB.note`) and annotation arrows explain the drawing, like a teacher's notes. Two or three per scene at most.
- The mannequin is the stand-in for any person: pose it with angles, reveal it part by part (`pp: {head, torso, arms, legs}`) when the script lists parts.
- Stage reset = the eraser: `LB.eraseAt(cut)` at load time, 1-2 times per reel, in the pause before a sentence.
- Key content in scene y 540-1480; captions at screen y 210-430. Lettering ≥ 54 px; `LB.capStyle.maxWords` 5 keeps lines short.
- Nothing branded: no logos, no real people, no characters from shows.

---
Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226
