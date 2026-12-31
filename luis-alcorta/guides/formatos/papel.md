# Format: Papel recortado (paper cut-out)

targets: mode=bar motion=5.0 big=0.5 flat_level=3.0 flat_max=0.15 lines_s=35 helpers_s=1.2

Measured: this bar comes from thirteen finished reels in this format. It is the one format whose checks rest on real measurement. It tells you how much moves, not whether people stay, so a calmer reel that looks right can be fine: say so instead of adding noise.

**When to use.** Curious facts, the human body, education, everyday things explained. This family (visual explanations of everyday things) has the best public evidence in the catalogue.

**Look.** Torn-paper shapes with a white rim and a soft shadow, paper fibre texture, puppet-like characters with big eyes, layered paper scenery. Captions on torn paper strips, navy Figtree 800, one key word on a coloured strip.

**Engine and kit.** canvas2d + `kits/formatos/papel/paper_kit.js` (`window.PK`). Read the header of `scenes/paper_kit.js` in the project: it lists every primitive, background and character. Draw on K. Captions come from `PK.captions(K, t)` in each scene's `top()`, so `reel.json` has `"captions": false`.

**Rules.**
- The kit's kid, doctor and scenery are a starting cast. Each reel still invents its props, and usually a `<topic>_kit.js` of its own. Finished reels in this format carried 39-53 lines per second counting that kit.
- Characters can recur across a channel, saved in the bible. Their story is new each time.
- No weapons, no gore. The kit is toy-like on purpose.
- Keep the paper logic: things pop, flap, fold, tear and slide like paper. No glow, no gradients, no 3D.
- Key content above y 1400, captions may sit low (around y 1400-1545) if nothing important is under them. Move them with `PK.capStyle`, and start a phrase at a cut with `PK.capBreak`. `PK.capHide` hides captions in the last 0.5 s: with a short `tail`, override it so the last word stays.

---
Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226
