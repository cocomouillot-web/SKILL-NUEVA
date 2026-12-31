# Format: Adesivos (die-cut stickers)

targets: mode=guidance motion=4.5 big=0.4 flat_level=1.0 flat_max=0.2 lines_s=8 helpers_s=0.3

These numbers are a starting guess from one test reel (motion 4.4, big 0.31/s, flat 3 %). The look is flat colour on purpose, so the motion number sits low; the frames matter more. The tools report them and never fail on them.

**When to use.** Quick facts, lists, comparisons, light humour, youthful or everyday topics (phone habits, food, sleep, money tips). Works best when every stressed word can become a simple object or a word sticker.

**Look.** Flat vector art cut out with a thick white border, a thin grey edge and a soft shadow, as if printed on a sticker sheet. Stickers slap on with a squash, peel on from a corner (the back of the sticker shows while it lifts), drop or pop, bounce on their word and peel off. Each scene sits on one saturated colour (pink, teal, yellow, violet, orange, lime) with a quiet drifting pattern (dots, grid, stripes, stars, checker). Big numbers and key words are two-tone word stickers. The voice runs at the top as small word stickers, the key word in yellow Anton. Between scenes the whole frame peels away like a giant sticker.

**Engine and kit.** canvas2d + `kits/formatos/sticker/st_kit.js` (`window.ST`). Read the header of `scenes/st_kit.js` in the project: `ST.bg`, `ST.sticker` (modes slap / peel / drop / pop, out peel / fly / pop), `ST.word`, `ST.label`, the 38 ready artworks in `ST.art`, `ST.bounce`, `ST.burst`, `ST.peelAway`. Captions come from `ST.captions(K, t)` in every scene's `top()`, so `reel.json` has `"captions": false`.

**Rules.**
- One idea per scene, one background colour per scene, and change the colour at every cut. Cut with `ST.peelAway` called LAST in `back()`.
- Every stressed word gets a sticker on screen at its word (slap, peel or pop), and numbers become `ST.word` stickers ("20 MIN", "1 HORA"). Keep 3 to 6 stickers per scene; never one lone sticker in an empty frame.
- Stickers that stay on screen keep living: `ST.bounce` on later words, a small idle wobble, swap the art (a smiling face becomes a tired one) instead of redrawing the scene.
- Draw this script's own art in the same style (dark ink outline 6-8 px, flat colours, one white highlight), as cached stickers like `ejemplo/scenes/props.js`. Give each piece a unique cache key.
- No brands, logos, app icons or known characters on stickers: a phone is a generic phone, a notification is a generic card with a number.
- Keep the main stickers between y ≈ 380 and 1450; captions own the top 300 px.

**Example.** `kits/formatos/sticker/ejemplo/` is a finished 16 s test reel (timeline.js, script.txt, props.js, adesivos.js: four scenes about phone notifications, each with its own colour and a peel-away cut). Read it before writing a new reel; copy its patterns, not its story.

---
Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226
