# Format: Mosaico romano (Roman mosaic)

targets: mode=guidance motion=1.5 big=0.2 flat_level=0.6 flat_max=0.4 lines_s=5 helpers_s=0.3

Guidance only: these numbers come from one test reel (motion and flat measured on it, see the test notes).

**When to use.** Ancient history, inventions and where things come from, architecture, food and customs, facts and dates. Warm and handmade; the building-itself motion holds the eye.

**Look.** A Roman floor mosaic on cream limestone tesserae with grout lines, framed by a black-and-white meander border with a red fillet. Every figure is made of small stone tiles (black outlines, flat colour fields, gold tiles that glint) that fly in, spin and click into place. Words and numbers can be laid in tiles too. The spoken line sits on a tabula ansata (a red tiled plaque with white edging and gold dovetail handles) at the top, Playfair Display 800 in cream with grout lines across the letters; the key word in gold. All figures are original drawings in the style; no existing mosaic is copied.

**Engine and kit.** canvas2d + `kits/formatos/mosaico/mosaic_kit.js` (`window.MO`). Read the header of `scenes/mosaic_kit.js`: `MO.shape` turns any canvas drawing into tesserae, `MO.place` lays it (`p` 0..1, `order`, `from`), `MO.text` makes tiled words and numbers, `MO.motif` gives ready pictures (person, column, amphora, fish, bird, boat, sun, tree, volcano, arches, block, wreath, wave, sack, star, heart; `k` scales them). Background: `MO.bg.floor(K, t)` in `back()`. Captions: `MO.captions(K, t)` in `top()` (it also draws the border), so `reel.json` has `"captions": false`. Full example in `kits/formatos/mosaico/ejemplo/`.

**Rules.**
- Each scene is ONE floor panel: 3-5 tiled pictures that build up. Lay each one on its stressed word (`MO.place(K, shape, x, y, MO.lay(t, tWord - 0.1, 0.6-0.9))`) and keep earlier ones on the floor. Something must already be laying at the first frame of every scene.
- Draw this reel's own pictures with `MO.shape(key, w, h, g => {...})`: thick black outlines (12-16 px), flat colour fields, few details; they tile best at 300-900 px. Make shapes at load time (they are cut lazily, after the fonts load).
- The laying IS the motion: vary `order` (up, down, left, radial, random) and `from` (above, scatter, below). A finished shape can change by laying a new version over it (a block that gains gold crystals). Gold tiles glint by themselves.
- Red and gold are the focus colours; the cream floor carries the frame. One laying focus at a time.
- The caption plaque takes screen y 205-425; scene content lives in scene y 300-1850 inside the border (x 40-1040).
- Stage reset = falling terracotta tiles (`MO.tilesAt(cut)` at load time, 1-2 per reel); other cuts are hard cuts. `MO.clickAt(t)` adds the click of tiles.
- Key words: set them yourself with `MO.capEm` (and `false` for the rest when you want only your picks).
- Nothing branded: no logos, no real people, no copies of existing mosaics or artworks, no characters from shows.

---
Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226
