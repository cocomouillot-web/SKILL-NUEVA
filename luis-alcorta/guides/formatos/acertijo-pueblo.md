# Format: Acertijo no vilarejo (logic riddle in a village square)

targets: mode=guidance motion=4.0 big=0.5 flat_level=1.5 flat_max=0.3 lines_s=8 helpers_s=0.4

These numbers are a starting guess from one test reel (the example in the kit). The tools report them and never fail on them. Kit code is written in long lines, so `lines_s` reads low next to paper: compare reels of this format with each other.

**When to use.** Riddles and logic challenges that invite the viewer to play along: measuring with jugs, sharing, weighing, "how many moves?". The reel states the riddle, pauses so the viewer can think, then solves it move by move. It works for any puzzle that can be shown as containers or objects changing state, with a counter of moves.

**Look.** A sunny cartoon village square: pastel houses with terracotta roofs, green shutters and flower boxes, a clock tower with a patina dome, bunting, laundry and pigeons that move, a two-tier stone fountain in the middle and a ginger cat asleep on the cobbles. Two original characters stand behind the fountain (Lia, a girl with two hair puffs; Seu Bento, an old man with a flat cap, moustache and pocket watch). Clay jugs with number badges sit on the rim. Over it a game HUD in dark navy with mono type and mint numbers: numbered rule chips at the top, a level gauge per container on the fountain wall ("3 / 7 L"), a "Steps" panel, a think countdown, cards and a stamp. Captions are white words on a navy plate under the rules, the key word in mint.

**Engine and kit.** canvas2d + `kits/formatos/acertijo-pueblo/pueblo_kit.js` (`window.AP`). Read the header of `scenes/pueblo_kit.js` in the project: it lists the stage, the riddle engine, the characters, the HUD and the camera. Each scene draws the whole frame from `back()` in screen space with `AP.stage(K, t, { cam, mid, hud }, front)`: `mid` draws the characters (behind the fountain), `front` the jugs and gauges, `hud` the screen-space HUD; the stage draws the captions, so `reel.json` has `"captions": false`. A finished example (pt-BR, "7 L and 3 L jugs, measure exactly 1 L") is in `kits/formatos/acertijo-pueblo/ejemplo/`: copy its `timeline.js` and `scenes/acertijo.js` into a project after `reel new` (and delete `scenes/inicio.js`) to see the whole pattern run.

**Rules.**
- Structure: riddle (rules appear on the words that state them) → a pause to think (`dim` + `AP.think` countdown + `AP.known` card, 2-4 s, the voice says "pause") → solution, one move per spoken verb → the answer stamp (`AP.badge`) and the move count. Never reveal the answer before the pause.
- Moves come from `AP.puzzle`: give capacities and `[t, 'fill'|'pour'|'empty', a, b]` cued on the verbs. The kit computes the levels, so the gauges are always right; check the answer yourself before writing the script.
- The riddle must be solvable and the solution correct. If the script claims "minimum N steps", verify it.
- Rules: 1 to 4 chips, short, uppercase, one idea each. A chip with `wide: true` and parts lights each verb as it is used.
- One focus at a time: the jug that moves glows coral, its gauge too. Characters react on their words (wave, point, shrug with "?", think, cheer). The camera pushes to the rim for the jugs and pulls back for the reactions and the answer.
- Key content between y 470 and 1480 and inside x 60..1020; rules sit at y 150-280, captions at y 330, the Steps panel at y 1580 (it may sit near the Instagram buttons, as a scoreboard; never put the answer there).
- Captions, rule chips and card text in the reel's language. HUD words ("Steps", "think, you can pause", "FILL") follow `reel.json` `"language"` (pt, es, en built in) and can be overridden in `reel.json` `ui`.
- No real people, brands or places. The characters belong to this kit; invent new ones (another kid, a shopkeeper) by drawing them in the scene file if the story needs them.

---
Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226
