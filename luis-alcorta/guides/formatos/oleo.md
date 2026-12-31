# Format: Pintura al óleo (oil painting painted live)

targets: mode=guidance motion=1.5 big=0.1 flat_level=0.6 flat_max=0.45 lines_s=5 helpers_s=0.3

Guidance only: these numbers come from one test reel (motion and flat measured on it, see the test notes).

**When to use.** Art and history, biographies, curious facts from the past, objects and places with a story, atmospheric tales. Warm and crafted; watching a picture appear stroke by stroke holds the eye.

**Look.** A toned linen canvas in a slim gilded frame. Every scene is painted live in thick impasto strokes: each stroke has a lit ridge and a shadow edge, the strokes follow the forms (along edges) and flow across flat areas, a coarse underpainting comes first and the detail strokes after it. A real brush travels with the newest strokes. Earth tones carry the palette (umber, sienna, ochre) with ultramarine and a cadmium/vermilion focus. The spoken line is written in Playfair Display italic 700, ivory, over a band of dark umber paint brushed across the top; the key word in cadmium yellow. All pictures are original; no existing painting or painter's composition is copied.

**Engine and kit.** canvas2d + `kits/formatos/oleo/oil_kit.js` (`window.OL`). Read the header of `scenes/oil_kit.js`: `OL.picture` turns any canvas drawing into strokes, `OL.paint` paints it (`p` 0..1, `brush: true` for the travelling brush, `rot`/`pivot` to turn a finished picture), `OL.backdrop` + `OL.paintBackdrop` paint the whole frame, `OL.text` paints words and numbers, `OL.motif` gives ready pictures (sun, moon, cloud, hills, sea, tree, cypress, house, boat, person, vase, fruit, cup, heart, field, bottle). Background: `OL.bg.canvas(K, t, {tone})` in `back()`. Captions: `OL.captions(K, t)` in `top()` (it also draws the frame), so `reel.json` has `"captions": false`. Full example in `kits/formatos/oleo/ejemplo/`.

**Rules.**
- Each scene is ONE painting: paint the backdrop first (0.5-0.6 s from the cut), then 2-4 pictures, each one on its stressed word (`OL.paint(K, pic, x, y, OL.lay(t, tWord - 0.1, 0.6-0.9), {brush: true})`). Earlier pictures stay.
- Draw this reel's own pictures with `OL.picture(key, w, h, g => {...})` using gradients for light and shade (light from the top-left): the strokes pick up the colour shifts, so a flat fill paints flat. 200-900 px pictures; brush 10-16 for objects, 24-34 for backdrops.
- Painting IS the motion; once painted, a picture can move as a whole (a balance tipping with `rot`, a boat bobbing, a slow camera push). One painted focus at a time.
- Cadmium and vermilion are the focus colours; earth tones and ultramarine carry the frame.
- The caption band takes screen y 228-448. Key content in scene y 520-1800.
- Stage reset = three brush swipes (`OL.swipeAt(cut)` at load time, 1-2 per reel); other cuts are hard cuts.
- Key words: set them yourself with `OL.capEm` (and `false` for the rest when you want only your picks).
- Nothing branded: no logos, no real people, no copies of existing paintings, no characters from shows.

---
Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226
