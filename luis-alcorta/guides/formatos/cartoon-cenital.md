# Format: Cartoon cenital (top-down cartoon with a magnifier)

targets: mode=guidance motion=7.0 big=1.2 flat_level=2.0 flat_max=0.15 lines_s=45 helpers_s=2.5

These numbers are a starting guess from one test reel (the example in the kit: motion 10.0, big/s 2.2, flat 0 %, craft 49.5 lines/s on a renamed copy). The tools report them and never fail on them.

**When to use.** The human body, sleep, habits at home, what happens inside something everyday: why fingers wrinkle in the bath, why lying still hurts, what a sponge does under the sink. It explains a mechanism you can't see by opening it up with a lens right where it happens.

**Look.** A home drawn as a flat cartoon and seen from straight above, cut open like a floor plan: wood floors, tiles, patterned rugs, walls as thick dark bands. People lie in bed or in the bath face up, or walk seen from above. Thick dark outlines, flat fills with a soft top-left light, print grain and a soft vignette. Red-orange heat spots mark where something presses. A magnifier lens with a red rim pops open over the spot and shows a cross-section (skin layers, fat cells, blood flowing, a tube, or any section you draw). Captions are ONE big white word at a time in the middle of the frame (screen y 1300), dark outline and shadow.

**Engine and kit.** canvas2d + `kits/formatos/cartoon-cenital/cenital_kit.js` (`window.CN`). Read the header of `scenes/cenital_kit.js` in the project: it lists every floor, piece of furniture, person, signal, lens section and option. Each scene draws the whole frame from `back()` with `CN.stage(K, t, { cam: CN.cam(t, keys) }, (K, t) => { ... })` in world pixels; the stage applies the top-down camera, adds grain, vignette, iris transitions and the captions, so `reel.json` has `"captions": false`. A finished example (four scenes, pt-BR, "why fingers wrinkle in the bath") is in `kits/formatos/cartoon-cenital/ejemplo/`: after `reel new`, copy its `script.txt`, `timeline.js` and `scenes/historia.js` into the project and delete `scenes/inicio.js` to see the whole pattern run.

**Rules.**
- The camera moves, the world stays. Build one floor plan per scene (or one for the whole reel) and fly over it with `CN.cam` keys on words: wide to place the room, push to the detail on the stressed word, pull back. Never a static frame for more than a second: `CN.drift` adds a handheld float.
- One lens at a time, opened on its word, with `target` pointing at the exact spot. Inside the lens the section must CHANGE on the words (`press`, `flow`, `crack`, layer `wave`/`phase`), not just sit there.
- Scene changes: a hard cut, or `iris: [tCut]` on the stage (a red-rimmed circle closes and opens) for a change of place or of level (outside → inside).
- Each reel invents its own props (a hand on the tub rim, a rubber duck, a tyre): the kit's furniture and people are the set, not the story.
- Key content between screen y 300 and 1450, x 60..1020. The caption word sits at y 1300: keep faces and labels off that line (`CN.capY` moves it for a beat). HUD chips (`CN.chip`) go in the stage `post` (screen space), near y 250.
- Health: explain, never advise. A hypothesis says so on screen (a "hipótese" chip). Generic people only; no real hospitals, brands or products.
- Words show as spoken; mark the 3-5 words that carry the reel with `CN.capEm` (they come out bigger).

---
Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226
