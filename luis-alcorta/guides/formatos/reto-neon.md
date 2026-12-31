# Format: Reto neón (neon challenge game)

targets: mode=guidance motion=2.0 big=0.15 flat_level=1.0 flat_max=0.7 lines_s=4.5 helpers_s=0.5

These numbers are a starting guess from one test reel (the example in the kit). The tools report them and never fail on them. This format is calm on purpose: the viewer's eye must be able to track the balls, so long "flat" stretches while they think are part of its language (the reference game reels measure about the same).

**When to use.** Attention and memory tests ("follow the red ball"), quick illusions, "which one is it?", spot-the-difference style puzzles, any reel whose hook is "can you do it?" and whose payoff is a reveal. It invites a comment with the answer. It is not for explaining a mechanism or telling a story.

**Look.** A deep night-blue field with a soft violet halo and slow stars. In the middle, one glowing silhouette (a person, a bust, a phone, a ring or a hand) with a dark fill and a bright edge that fades out at the bottom. Glossy glowing balls (or neon shell-game cups) sit on it and swap places along arcs, leaving short comet trails. HUD in clean sans: an instruction pill ("SIGA A BOLA VERMELHA"), a five-segment DIFFICULTY bar that climbs green → yellow → red while the field warms to red, a ring countdown, numbered spots 1 2 3 on glowing platforms, and a lime sticker "ERA ESTA!" on the reveal. Captions are white words at the top that appear as spoken; the key word sits on a lime plate with dark text.

**Engine and kit.** canvas2d + `kits/formatos/reto-neon/challenge_kit.js` (`window.RN`). Read the header of `scenes/challenge_kit.js` in the project: it lists every figure, HUD piece, the shuffle and the options. Each scene draws the whole frame from `back()` in screen space with `RN.stage(K, t, opts, (L, t) => { ... })`; the stage paints the field, adds bloom and vignette and draws the captions, so `reel.json` has `"captions": false`. A finished example (four scenes, pt-BR, "follow the red ball") is in `kits/formatos/reto-neon/ejemplo/`: copy its `timeline.js` and `scenes/desafio.js` into a project after `reel new` to see the whole pattern run.

**The game has to be fair and has to work.**
- Build the moves with `RN.shuffle({ spots, t0, t1, want: { ball, spot } })`. It is deterministic, speeds up from start to end and searches seeds until the target ends where the script says. **The answer the voice gives must be the answer on screen**: compute the slot from `SH.final()` (as the example does) and make sure the script's number matches (`want`).
- One shuffle drives every scene of the game, so the balls never jump at a cut. More spots than balls is fine (empty spots let a ball travel alone).
- The swaps must stay trackable at the start (rate about 1 per second, 0.8 s each) and get hard at the end (3-4 per second, two at once). Never move faster than the eye can follow for the whole reel: then it isn't a game.
- The reel's rhythm: rule (marked target, pill) → game (difficulty climbs, colours merge, a shake or a red pulse on "faster" / "don't blink") → pause to think (spots 1 2 3, countdown, timer) → reveal (flash, burst, sticker, the badge with the answer).

**Rules.**
- Things move on their word: the colours merge on "same colour", the bar jumps on "faster", the countdown starts on "write it", the reveal lands on the number.
- One focus at a time: the target ring disappears when the game starts; on the reveal the other balls dim.
- Each reel still invents its own game (what to follow, on which figure, the twist: colours merge, a ball hides under a cup, two targets): the kit is the board, not the reel.
- Key content between y 430 and 1420 and inside x 60..1020. The silhouette's legs may run under the Instagram buttons because they fade out.
- Don't promise anything about the viewer ("only 1% get it", "you're a genius"): no invented statistics. Ask, don't rank.
- Strings come in pt, es and en: `RN.say('difficulty' | 'itWas' | 'go' | 'follow' | 'where')`; write any other on-screen word in the reel's language.

---
Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226
