# Format: Art Déco (1930s poster in black lacquer and gold)

targets: mode=guidance motion=5.0 big=0.9 flat_level=1.0 flat_max=0.2 lines_s=6 helpers_s=0.2

These numbers are a starting guess from one test reel. The tools report them and never fail on them.

**When to use.** Period stories, records and races, inventions, luxury, cities and buildings, anything that should feel grand and elegant ("the tallest", "the first", "the most expensive").

**Look.** A 1930s poster: polished black lacquer (jade or cinnabar for a contrasting card), gold that catches a light band moving across it, stepped-corner frames traced by thin double rules, sunbursts and fans, stepped towers with lit windows, columns, a sunburst clock, engraved plates, and marquee bulbs that switch on one by one and then chase. Symmetric compositions, tall spaced capitals. Motion is calm and elegant: things rise, trace and light up; the big moments are a sunburst opening, a spire rising, bulbs igniting, a glint. The voice runs as a marquee line in gold between two double rules at the top.

**Engine and kit.** canvas2d + `kits/formatos/art-deco/deco_kit.js` (`window.DECO`). Read the header of `scenes/deco_kit.js` in the project: it lists every primitive (lacquer grounds, gold, frames, bulbs, sunburst, fan, chevrons, rules, towers, columns, clock, medallion, plaque, profile portrait, ruler, titles, door and fan wipes, captions). Draw everything in `back()` (screen space); captions come from `DECO.captions(K, t)` in each scene's `top()`, so `reel.json` has `"captions": false`.

**Rules.**
- One poster per sentence (3-5 s). Build it up on the stressed words: the frame traces, then the hero rises, a sunburst opens, a plate or title lights up; earlier pieces stay and keep living (windows switch, bulbs chase, gold shimmers).
- Gold on black is the base; ivory only for the one word or object that must read first. Keep compositions symmetric around x 540 unless the story is a comparison (two towers, two numbers).
- Cut with `DECO.doors` or `DECO.fanWipe` (call it at the end of `back()` in BOTH scenes around the cut); 1-2 wipes per reel, hard cuts elsewhere.
- No real building, brand, hotel, ship, film poster or logo is drawn as itself: towers, liners and portraits are generic and geometric.
- Titles are the reel's own words in its language, 1-3 words, in tall spaced capitals. Key content inside x 60..1020 and above y 1400; the ground line and fans may sit lower.

**Example.** `kits/formatos/art-deco/ejemplo/` is a finished 20 s test reel about the race to the sky in 1929 (timeline.js, script.txt and `scenes/cartazes.js`: four posters with a door and a fan wipe). Read it before writing the first poster of a new reel; copy its patterns, not its story.

---
Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226
