# Format: Scrapbook (memory album)

targets: mode=guidance motion=3.0 big=0.6 flat_level=1.2 flat_max=0.5 lines_s=6 helpers_s=0.2

These numbers come from one test reel (grandma's first trip at seventy, 17 s). Things land with a slap and then lie still on the page, so `reel motion` can report calm stretches between words: the tools report the numbers and never fail on them. Judge the frames.

**When to use.** Memories and family stories, trips, "a year in my life", timelines, before/after a change, lessons learned, gratitude, birthdays and milestones, travel tips. Good when the story is a collection of moments or keepsakes. Not for technical screens or dense numbers.

**Look.** A kraft-paper album page seen from above, with the binding holes on the left and a patterned paper mat (gingham, dots, stripes, floral, grid) taped on it. Memories land one by one with a slap and a soft shadow: polaroids that DEVELOP from grey to colour (ten photo scenes plus portraits), washi tape that unrolls over them, postage stamps with perforated edges, rubber-stamp postmarks that slam, train tickets, manila tags, typed notes, a torn map with a route that draws itself, pressed flowers and leaves, glossy stickers, cut-out "ransom" letters for years and numbers, and white gel-pen doodles (arrows, loops, stars, hearts). Captions are typed on a typewriter on torn paper strips held by a bit of tape, letter by letter as they are spoken, with the key word in the red half of the ribbon. Scene changes slide a fresh album page over the frame.

**Engine and kit.** canvas2d + `kits/formatos/scrapbook/scrapbook_kit.js` (`window.SB`). Read the header of `scenes/scrapbook_kit.js` in the project: page and mats, every memory piece, the gel pen, the page slide and the captions. Captions come from `SB.captions(K, t)` in each scene's `top()`, so `reel.json` has `"captions": false`; the engine's phrases still drive them, so `PHRASES` in timeline.js sets the emphasis (one red word per phrase).

**How a scene is built.**
- `back`: `SB.page(K, t, { mat, age: t - S0 })` (a different mat per scene so the pages read apart).
- `draw`: pieces from the bottom of the pile to the top. Each piece gets `age: t - wordAt(...)`, so it lands ON its word; later pieces overlap earlier ones, like a real album.
- Every stressed word lands or changes one thing: a polaroid lands and develops, tape unrolls over it, a postmark slams on a number, the route draws and a plane sticker flies along it (`SB.map` returns the route), the gel pen circles or points at the newest piece, ransom letters spell a year or a number.
- Invent the reel's own keepsakes: pass your own photo `(c, w, h, t) => {}` to `SB.polaroid`, your own stamp art, the reel's own words on tickets, tags and notes.
- `top`: `SB.captions(K, t)`, then `SB.turn(K, t, cut)` for each cut that touches the scene (the outgoing scene AND the incoming one). The new page covers the last 0.36 s before a cut: nothing important may land there.

**Rules.**
- Paper logic only: pieces drop, slap, settle, unroll and develop; nothing floats or glows.
- One focus piece per beat (a polaroid 500-700 px, a ticket, the map), 2-5 pieces around it, overlapping; a page should end full, like an album page.
- Words on tickets, tags, notes and photo labels are in the reel's language.
- Generic photos and keepsakes only: no real people, no brands, logos, real tickets or real places' trademarks.
- Key content between scene y 480 and 1750, inside x 120..1000. Captions sit at screen y 220-440 over the kraft.
- One page per sentence or two (3-5 s), cut on a new sentence (`sentenceAfter`).

---
Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226
