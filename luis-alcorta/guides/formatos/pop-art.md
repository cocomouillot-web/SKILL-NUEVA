# Format: Pop art (1960s pop-art canvas)

targets: mode=guidance motion=7.0 big=1.2 flat_level=1.0 flat_max=0.2 lines_s=6 helpers_s=0.2

These numbers are a starting guess from one test reel. The tools report them and never fail on them.

**When to use.** Fun facts, accidental inventions, everyday objects with a story, humour, a moment of surprise ("the chocolate had melted!", "POW! popcorn everywhere").

**Look.** A 1960s pop-art painting filling the whole screen, one per beat: giant Ben-Day dots, flat primaries (red, yellow, blue, sky, pink) with black and white, thick black contours with the colour plate printed slightly off register, dramatic close-up faces with dotted skin, objects drawn as bold icons, silkscreen grids that repeat one object in four colourways, spinning rays, and POW! bursts with extruded letters. It is not a comic page: no panels, no narration boxes, no page turns. The voice runs as big slanted capitals with a black contour and a hard blue shadow straight on the painting near the top; the key word turns yellow with a red shadow.

**Engine and kit.** canvas2d + `kits/formatos/pop-art/pop_kit.js` (`window.POP`). Read the header of `scenes/pop_kit.js` in the project: it lists every primitive (canvas grounds with dots or rays, the close-up face, objects, popcorn and flying bursts, POW!, balloons, giant titles, the silkscreen grid, dot and flash wipes, captions). Draw everything in `back()` (screen space); captions come from `POP.captions(K, t)` in each scene's `top()`, so `reel.json` has `"captions": false`.

**Rules.**
- One full-bleed painting per sentence (3-5 s). Each one has a single hero: a face, an object, or a grid. Build it on the stressed words: the hero pops in with an overshoot, the expression changes, the object reacts, a title lands; earlier pieces stay.
- Change the ground with the beat: dots for calm, rays for excitement, a flat colour behind a grid. Keep to the palette; brown and green only for objects that need them.
- One POW! (or another original sound word in the reel's language) per reel or per climax, on the word itself. Balloons hold 1-3 words.
- Faces are the kit's generic close-ups (`who: 'him' | 'her'`). Never copy a real painting, comic panel, character, celebrity or brand; products are generic (no logos or labels with names).
- Cut with `POP.dotWipe` or `POP.flash` (call it at the end of `back()` in BOTH scenes around the cut).
- Key content inside x 60..1020 and above y 1400; grounds and grids may run to the edges.

**Example.** `kits/formatos/pop-art/ejemplo/` is a finished test reel about the melted chocolate bar that led to the microwave oven (timeline.js, script.txt and `scenes/quadros.js`: four paintings with dot and flash wipes). Read it before writing the first painting of a new reel; copy its patterns, not its story.

---
Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226
