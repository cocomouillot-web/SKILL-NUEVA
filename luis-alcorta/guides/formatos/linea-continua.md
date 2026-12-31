# Format: Línea continua (one continuous line)

targets: mode=guidance motion=1.0 big=0.0 flat_level=0.6 flat_max=0.35 lines_s=3 helpers_s=0.2

Guidance only: these numbers come from one test reel (motion 2.0, flat 5 %). There is only one line on screen, so the line count per second is low by design.

**When to use.** Ideas that grow or turn into something else: a story, a change, a habit, a metaphor ("a seed becomes a tree, a talk becomes a plan"). Calm, elegant, minimal. Best with short sentences that each name a thing.

**Look.** Warm paper, ONE ink line that never lifts. It enters from the edge of the frame, draws a shape, then flows into the next shape without a cut, rippling from one end to the other. Behind the line, one or two flat colour blobs (terracotta, mustard, sage, blue) printed slightly out of register. Captions in Instrument Serif at the top; the key word in italic terracotta with a small flourish under it.

**Engine and kit.** canvas2d + `kits/formatos/linea-continua/oneline_kit.js` (`window.LC`). Read the header of `scenes/oneline_kit.js`: the line (`LC.line` with a list of keys), the shape library (`LC.SHAPES`: the doodles plus face, faces, sprout, tree, mountain, hourglass, bird, infinity, spiral, wave, plane, envelope, stairs, horizon), blobs, labels and the paper variants. Background: `LC.bg.paper(K, t, {variant})`. Captions: `LC.captions(K, t)` in `top()`, `"captions": false`. Full example in `kits/formatos/linea-continua/ejemplo/`.

**Rules.**
- Define the reel's line ONCE in `timeline.js` as a global const (keys with `t`, `shape` or `parts`, `x`, `y`, `s`) and call `LC.line(K, t, LINE)` from EVERY scene, so the line continues across cuts. Hard cuts are fine: the line does not jump.
- One key per noun in the script, timed a little before its word (`wordAt(word) - 0.25`, `dur` 0.6-0.9). Too many keys in a row make it look nervous: leave at least 0.8 s between keys.
- Several small shapes in one key (`parts`) for "a conversation" or "two people"; the line still joins them in one pass.
- The colour blobs belong to the current shape: scale them in with `p: LC.pop(...)` under the line, one or two per frame, never gradients.
- Labels (`LC.label`) are rare and small: a year, a number, one word.
- Key content in scene y 560-1440; captions at screen y 220-400.
- Key words: `LC.capEm`, `LC.capBreak` for a clean line break. One flourish per phrase.
- Nothing branded: no logos, no real people, no characters from shows.

---
Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226
