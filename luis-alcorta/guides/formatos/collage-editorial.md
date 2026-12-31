# Format: Collage editorial (editorial collage)

targets: mode=guidance motion=1.5 big=0.2 flat_level=0.6 flat_max=0.4 lines_s=8 helpers_s=0.5

Guidance only: these numbers come from one test reel (motion and flat measured on it, see the test notes).

**When to use.** Explaining why something happens or where it comes from: economy and prices, news explained, the origin of a product, comparisons with figures. Smart and graphic; it reads as "a magazine explains it".

**Look.** Off-white paper with fibres (optionally a faint layout grid). Halftone "photos" printed in black dots (or duotone on lemon, pink, mint) cut out with a white edge and a soft shadow; torn blocks of cobalt, tomato, lemon and mint paper; typed documents, receipts and hand-drawn charts on graph paper; masking tape, paper clips, sticky notes; red rubber stamps and red marker circles, arrows, crossings and underlines drawn on. The spoken line is set as cut-out words at the top, each word on its own label in a different type (Anton, Playfair, Barlow Condensed, Inter; black, white, lemon, cobalt) slapped on when it is said; the key word bigger on tomato red. Distinct from the investigation board (no cork, no pins, no strings) and from the newspaper format (no columns, no masthead). All cut-outs are original drawings.

**Engine and kit.** canvas2d + `kits/formatos/collage-editorial/collage_kit.js` (`window.CE`). Read the header of `scenes/collage_kit.js`: `CE.photo` turns a grey drawing into a halftone cut-out, `CE.place` slaps it on, `CE.motif` gives ready cut-outs (cup, plant, bust, hand, building, globe, phone, coins, car, bulb, beans, sun, house, bag), and the paper and ink pieces (`CE.block`, `CE.doc`, `CE.label`, `CE.note`, `CE.tape`, `CE.clip`, `CE.stamp`, `CE.marker`, `CE.circle`, `CE.arrow`, `CE.cross`, `CE.underline`). Background: `CE.bg.paper(K, t, {grid})` in `back()`. Captions: `CE.captions(K, t)` in `top()`, so `reel.json` has `"captions": false`. Full example in `kits/formatos/collage-editorial/ejemplo/`.

**Rules.**
- Each scene is ONE spread: a coloured block first, then 3-5 pieces that land on stressed words (a cut-out, a document, a label, a stamp, a marker mark). Earlier pieces stay; the newest one gets the red (stamp, circle, arrow).
- Mix kinds on every spread: one big cut-out (the subject), one document or chart (the evidence), one marker mark or stamp (the point). Tilt everything a few degrees; tape the big pieces.
- Draw this reel's own cut-outs with `CE.photo(key, w, h, g => {...})` in greys with gradients (light from the top-left); 300-600 px. Real objects, never logos or real people.
- Numbers go on documents, labels, notes or stamps, never as loose text.
- Red (marker, stamp, the key word) is the focus colour; cobalt and tomato blocks carry the page.
- Captions take screen y 220-450. Key content in scene y 560-1800.
- Stage reset = a torn sheet slapped over the page (`CE.sheetAt(cut, {col})` at load time, 1-3 per reel); other cuts are hard cuts.
- Key words: set them yourself with `CE.capEm` (and `false` for the rest when you want only your picks).
- Nothing branded: no logos, no real people or photos of them, no newspaper or magazine names, no characters from shows.

---
Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226
