# Format: Bordado (embroidery)

targets: mode=guidance motion=2.5 big=0.7 flat_level=1.0 flat_max=0.7 lines_s=5.5 helpers_s=0.2

These numbers come from one test reel (a grandmother's "one stitch a day", 19 s). Stitches appear a few pixels at a time, so `reel motion` reports long "flat" stretches while the needle is still sewing. The tools report the numbers and never fail on them: judge the frames.

**When to use.** Family stories, memories, habits and patience ("one stitch a day"), wellbeing, gentle advice, step-by-step processes where something is built little by little. Not for fast news, dense numbers or technical screens.

**Look.** A wooden table seen from above with spools and scissors; a round embroidery hoop with stretched linen (visible weave, tension shading, brass screw). Everything inside the hoop is thread: satin-stitch fills with sheen, running, back, chain and stem stitch lines, french knots, lazy-daisy petals, cross-stitch pixels, embroidered lettering. Lines sew themselves: stitches appear one after another with the needle travelling at the tip and its thread trailing. Captions are embroidered word by word on a linen label with pinked edges and a red running-stitch border; the label grows with the words; the key word is in red thread. Scene changes are a gingham fabric panel with stitched hems sliding over the frame.

**Engine and kit.** canvas2d + `kits/formatos/bordado/embroidery_kit.js` (`window.BD`). Read the header of `scenes/embroidery_kit.js` in the project: table and hoop, every stitch, lettering, patches, motifs (flower, leaf, heart, star, sun, cloud, house, tree, bird, wave, mountain), the embroidered person, the fabric transition and the captions. Draw on K. Captions come from `BD.captions(K, t)` in each scene's `top()`, so `reel.json` has `"captions": false`; the engine's phrases still drive them, so `PHRASES` in timeline.js sets the emphasis (one or two red words per phrase, phrases of 3-6 words read best on the label).

**How a scene is built.**
- `back`: `BD.bg(K, t, { spool, spool2 })` (the table; change the spool colours per scene).
- `draw`: `BD.hoop(K, t)` first, then far to near, then `BD.rim(K, t)` last. Keep every stitch inside `BD.HOOP` (centre 540, 960, radius 520, scene space) with 30 px to spare.
- Every stressed word sews or changes one thing: `p = BD.sew(t, wordAt(...) - 0.1, 0.8)` drives a shape from nothing to finished, with the needle at the tip. Earlier shapes stay finished; give the scene life with knots popping, a bird flapping, a calendar of crosses filling, a slow camera push or a close-up that pulls back.
- Invent the reel's own props with the stitch primitives (`BD.satin` for any outline, `BD.run` for any line, `BD.knot`, `BD.pixels`, `BD.text`): a stitched speech bubble, a cross-stitch calendar, an embroidered number.
- The person (`BD.person`) sews itself in with `p`; give a recurring character fixed thread colours and `hairStyle`. Pass `key` for static shapes so their stitches are cached.
- `top`: `BD.captions(K, t)`, then `BD.swap(K, t, cut, { col })` in the top() of BOTH scenes around a cut.

**Rules.**
- Thread logic: things are sewn, never pop in as flat shapes. Satin for areas, stitch lines for outlines, knots for dots. No gradients or glow inside the hoop.
- Calm pace: one thing sews at a time; never more than two needles on screen.
- Three or four thread colours per scene plus the red accent; leave linen showing around the figures.
- Generic motifs only: no characters, logos or patterns from any brand or work, no real people.
- Captions sit on the table above the hoop (screen y 180-460); key content stays inside the hoop.
- Cut every 3-6 s with the fabric panel or a hard cut on a new sentence.

---
Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226
