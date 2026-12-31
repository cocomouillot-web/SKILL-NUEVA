# Format: Objeto macro 3D (everyday object up close)

targets: mode=guidance motion=8 big=2 flat_level=1.5 flat_max=0.2 lines_s=6 helpers_s=0.2

These numbers are a starting guess from one test reel (the example in the kit). The tools report them and never fail on them. Scene code in this kit is written in long lines, so `lines_s` reads low next to paper: compare reels of this format with each other.

**When to use.** Design details nobody looks at: why a part has that shape, what a groove, a strip, a gap or a brush is for, how small a safety margin is. One object, one part, one answer. It explains a mechanism by showing it running up close, so it suits "why does X have Y?" scripts of 20-40 s.

**Look.** A cool slate studio, soft top light and a warm rim. The camera is right down at the object: grooved metal, yellow safety strips, black rubber, a few glowing edge lines that trace the part being explained, and a dark measurement card with a big yellow number ("7 mm") pinned to it by a thin dimension line. Low-poly, clean, slightly toy-like proportions; no texture photos. Captions are the engine's top captions: white words, said words grey, one key word per group in a yellow selection box.

**Engine and kit.** stage3d (`guides/engines/stage3d.md`) + `scenes/kit/macro.js` (`import * as M from './kit/macro.js'`). Read the header of `scenes/kit/macro.js`: it lists the set, every prop, the light lines, the HUD and the camera helpers. Units are centimetres. Every scene calls `M.world(ctx)` in `init`, and in `update` starts with `if (!M.own(t, spec)) return; M.frame(ctx, t, {...})`, then shows only what that beat needs (`M.frame` hides every prop and HUD item each frame). The kit ships a running escalator (grooved steps, risers, yellow strips, comb plates, side brushes, handrail), a sneaker, a pencil, a coin, a ruler and a bolt. For any other object, build it in the reel's own scene files with `M.mat`, `M.geo` and `M.ribs` (rounded boxes, lathes, extrusions; see section 9 of the engine guide). A finished example (five beats, pt-BR, "why escalator steps have grooves") is in `kits/formatos/objeto-macro-3d/ejemplo/`: after `reel new`, replace the project's `plan.js` and `scenes/*.js` (keep `scenes/kit/`) with the example's and copy its `script.txt` to see the whole pattern run.

**Rules.**
- One object and ONE part per reel. Every beat is about that part: what it is, what it touches, what would happen without it.
- The camera stays close. Wide shots are short (a reveal or the closing frame); the explanation happens at 20-120 cm from the object. A whole object that is 1 m wide is not a macro shot.
- Light marks meaning: red edges trace the part being explained (`E.update(t, {glow})` on the escalator, `M.glowLine` on your own props), yellow marks the answer (the measure, the gap, the comb). Never more than two glowing things at once.
- One measurement card per reel, maybe two, each on the word that says the number. The number must be true: a sourced figure, or something everyone can check (a pencil is about 7 mm across). An illustrative size says "about".
- Something moves in every shot: the steps run, the object rides, the camera drifts or pushes. Cut or reframe on stressed words (`transition: 'cut'` or a short `whip` in `plan.js`).
- Keep the camera inside the object's own space: on the escalator stay between the skirts (|x| < 45 cm) or above the decking, or the walls will fill the frame.
- Generic objects only: no brands, logos or shoe models; the sneaker is a plain silhouette with a colour block.
- Tags (`M.tag`) are one or two words, lowercase, pinned to the part, and never over the caption band (top 450 px).

---
Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226
