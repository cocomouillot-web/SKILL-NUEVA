# Format: Cartaz construtivista (constructivist poster)

targets: mode=guidance motion=6.0 big=1.2 flat_level=1.0 flat_max=0.2 lines_s=6 helpers_s=0.2

These numbers are a starting guess from one test reel. The tools report them and never fail on them.

**When to use.** How things work, engineering and inventions, bold figures, one strong idea said loudly ("a quarter of the steel", "160 metres", "it grew from inside").

**Look.** A 1920s constructivist poster on aged cream paper, in three inks only: red, black and the paper. Bold diagonals, big circles and quarter wedges, thick rules, angled block capitals (Anton) that slam in letter by letter, halftone photomontage cut-outs with a cream border (a shouting profile, a pointing hand, an eye, a person seen from behind), lattice towers built from straight crossed bars, and red sound lines. Everything enters along its own axis with a hard overshoot; nothing floats. The voice runs as block words on a black band set at an angle at the top, the key word on a red plate.

**Engine and kit.** canvas2d + `kits/formatos/constructivista/cons_kit.js` (`window.CONS`). Read the header of `scenes/cons_kit.js` in the project: it lists every primitive (paper, bands, discs, wedges, rules, arrows, sound lines, grid, photomontage subjects and your own halftone cut-outs, lattice tower, megaphone, crane, X, block type, slash and split wipes, captions). Draw everything in `back()` (screen space); captions come from `CONS.captions(K, t)` in each scene's `top()`, so `reel.json` has `"captions": false`.

**Rules.**
- One poster per sentence (3-5 s). Compose on diagonals (-30° to -10° or the mirror) and build up on the stressed words: a disc slams, a band shoots across, a number lands, a cut-out slides in, a tower section rises; earlier pieces stay.
- Three inks only. Red for the one thing that matters now, black for structure, the paper for air. No gradients except inside the halftone cut-outs.
- Purely graphic. Never draw a political symbol (stars, hammer and sickle, flags), a slogan, a leader or a real poster. Photomontage subjects are generic people and objects; for a new subject, draw it in greys and let `CONS.halftone` turn it into a print.
- Cut with `CONS.slash` or `CONS.split` (call it at the end of `back()` in BOTH scenes around the cut).
- Block words are the reel's own words in its language, 1-2 per poster. Key content inside x 60..1020 and above y 1400; bands may run off the edges.

**Example.** `kits/formatos/constructivista/ejemplo/` is a finished 19 s test reel about a lattice radio tower that grew from inside (timeline.js, script.txt and `scenes/cartazes.js`: four posters with slash and split wipes). Read it before writing the first poster of a new reel; copy its patterns, not its story.

---
Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226
