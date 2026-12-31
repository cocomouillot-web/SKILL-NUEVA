# Format: Tinta china (ink and brush, sumi-e)

targets: mode=guidance motion=1.0 big=0.0 flat_level=0.6 flat_max=0.35 lines_s=3 helpers_s=0.2

Guidance only: these numbers come from one test reel (motion 4.8, flat 16 %). The format is deliberately sparse: few strokes per second, lots of empty paper.

**When to use.** Patience, wisdom, nature, history, slow growth, discipline, mindful habits; reflective scripts with short sentences. Calm and contemplative.

**Look.** Rice paper with long fibres. Black ink laid with a brush whose width follows the pressure: a swell where it lands, a taper where it lifts, a dry-brush tail that breaks into bristles. Diluted washes for mist and distant mountains, ink splatters on impact, and ONE red: the carved seal, a flat sun, a few blossoms. Captions in Playfair Display that bleed into the paper as they are said; the key word in vermilion italic with a dry-brush underline.

**Engine and kit.** canvas2d + `kits/formatos/tinta-china/sumi_kit.js` (`window.TC`). Read the header of `scenes/sumi_kit.js`: the brush (`TC.brush`, `TC.strokes`), washes and splatters, the motifs (enso, mountains, bamboo, leaf, plum branch, blossom, bird, moon, sun, a wandering figure, koi), the seal and the ink-bloom transition. Background: `TC.bg.paper(K, t)`. Captions: `TC.captions(K, t)` in `top()`, `"captions": false`. Full example (the bamboo) in `kits/formatos/tinta-china/ejemplo/`.

**Rules.**
- Every stroke is laid on its word with `p: TC.draw(t, wordAt('x', S0), dur)`; a stroke takes 0.2-0.6 s, a motif 0.6-1.2 s. Nothing pops in.
- Leave paper empty: one subject per frame, placed off-centre, with mist (`TC.wash`) for depth. Do not fill the frame.
- Ink for everything. Red only for the seal, the sun, blossoms, a koi or the caption's key word: one red thing per frame.
- The seal (`TC.seal`) is stamped on the key word of a beat, once or twice per reel. It is an abstract carved pattern by default; do not put real characters in it unless you know them.
- Splatters (`TC.splat`) are punctuation: on an impact word, at most once per scene.
- Stage reset = the ink bloom: `TC.inkAt(cut)` at load time, 1-2 times per reel between sections; other cuts are hard cuts or a slow camera move (`cam`).
- Key content in scene y 560-1480; captions at screen y 220-400.
- Nothing branded: no logos, no real people, no characters from shows, no copies of existing paintings.

---
Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226
