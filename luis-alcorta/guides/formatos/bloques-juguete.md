# Format: Blocos de brinquedo (toy blocks stop-motion)

targets: mode=guidance motion=3.0 big=0.2 flat_level=2.0 flat_max=0.2 lines_s=6 helpers_s=0.2

These numbers are a starting guess from one test reel (the example in the kit: motion 3.2, big 0.23/s, flat 0 %). Stop-motion steps at 12 fps, so the motion number reads low even when every beat is busy: judge by eye. The tools report the numbers and never fail on them.

**When to use.** How something is built or holds up (bridges, buildings, towers, structures), the steps of a process, simple physics (weight, balance, forces), anything you can explain by building it piece by piece on a table. Friendly for kids and adults. For a whole city or a system of many agents pick another format.

**Look.** Macro stop-motion on a warm wooden table: glossy plastic toy blocks in primary colours (bricks, cubes, planks, arches, arch stones, roof prisms, cylinders, balls), all generic with smooth tops and rounded edges, arriving one by one with a little drop and squash. The picture steps at 12 frames a second with the tiny jitter of hand-moved pieces and a light flicker; a shallow depth of field melts the room behind (warm wall, window light, lamp bokeh) into soft discs. The format's character is PINO, a wooden peg doll with a painted face, hair and a coloured body. Captions are chunky Nunito toy letters, each word in a different primary colour with a cream rim, hopping in at 12 fps; the key word bigger with a bar under it. Labels are paper flags on toothpicks and taped paper notes.

These are generic building blocks made for this skill: never draw studs, logos or the shape of any brand's bricks or figures, and never name a toy brand.

**Engine and kit.** stage3d + `kits/formatos/bloques-juguete/kit/bloques.js` (with `base.js`), copied into `scenes/kit/` by `reel new`. Read the header of `scenes/kit/bloques.js`: pieces and ready-made lists (`K.house`, `K.tower`, `K.wall`, `K.stairs`, `K.tree`, `K.car`, `K.arch`, `K.digits`), `K.place`, the stepped motion (`K.build`, `K.unbuild`, `K.st`, `K.jit`), `K.pino`, `K.frame`, camera (`K.shot`, `K.keys`) and HUD (`K.flag`, `K.note`, `K.arrow` marching cubes). Each scene builds its own group in `init` (`S = K.group(ctx)`, `K.place(S, list)`), and in `update` returns unless `K.show(S, t, spec)`; then `K.frame(ctx, t, { focus })` and `K.build(...)` cued on words. Units are blocks (~3 cm), `spec.o` is ignored. `reel.json` has `"captions": {"off": true, "keys": [...]}`; key words can also come from `plan.js` (`return { beats, keys }`).

A finished example (six beats, pt-BR, "why an arch bridge holds so much weight") is in `kits/formatos/bloques-juguete/ejemplo/`: copy its `plan.js` and `scenes/*.js` (not the kit) into a project after `reel new`, put its `script.txt` in place, run `tts.py --estimate` (or the real voice), and render. `scenes/ponte.js` shows shared set-ups (piers, arch stones, deck, the weight) and a curve along the arch for marching arrows.

**Rules.**
- Build the explanation: every stressed word adds, drops, breaks or moves a piece. Use `K.build` with a gap that fits the words (`(spec.t1 - cue) / pieces`), and an `order` when the build order matters (both feet first, keystone last).
- Everything that moves goes through `K.st(t)` (12 fps steps). Smooth motion breaks the stop-motion illusion.
- Forces and flows are little glowing cubes marching along a path (`K.arrow` with a `curve`), never vector arrows.
- PINO watches, points with a lean, hops on the payoff. One PINO on screen.
- Macro framing: camera low (elevation 8-16), distance ≈ 4 x the width to fill at fov 30, the focus point on the hero (`K.frame focus`) so the bokeh falls behind it. Hard cuts between set-ups, a slow stepped push inside each.
- Key content between y 470 and 1400 and inside x 60..1020; notes at y ~1240, flags pinned above the piece they name.
- Keep whites off pure white (they bloom). Primary colours plus white and wood only.
- Cost: a few dozen meshes plus a depth-of-field pass; a 20 s reel renders in about 30 s at 1080x1920.

---
Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226
