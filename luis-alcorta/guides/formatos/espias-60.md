# Format: Espiões dos anos 60 (1960s spy-film titles)

targets: mode=guidance motion=6.0 big=1.2 flat_level=1.0 flat_max=0.2 lines_s=6 helpers_s=0.2

These numbers are a starting guess from one test reel. The tools report them and never fail on them.

**When to use.** Secrets, hidden tricks, mysteries with a reveal, Cold War and period curiosities, any story that can be told as "there was a plan, and nobody noticed".

**Look.** The opening titles of a 1960s spy film, made of cut paper: one flat field colour per card (orange, teal, mustard, cream or ink), black paper silhouettes in profile that move in stop-motion steps (12 fps), concentric rings, big cut arrows, sliding bars and hand-cut lettering that drops in letter by letter. Four inks per card at most: the field, ink, cream and one accent. Edges are hand cut and re-cut 8 times a second, so even a still card is alive. The voice runs as opening credits on a black cut strip at the top.

**Engine and kit.** canvas2d + `kits/formatos/espias-60/spy_kit.js` (`window.SPY`). Read the header of `scenes/spy_kit.js` in the project: it lists every primitive (fields, cut-paper shapes, bars, rings, arrows, dots, spotlight, cast, props, titles, credits, wipes, captions). Draw everything in `back()` (screen space); captions come from `SPY.captions(K, t)` in each scene's `top()`, so `reel.json` has `"captions": false`.

**Rules.**
- One card per sentence (2-5 s). Change the field colour on every card and cut with `SPY.barWipe` or `SPY.iris` (call it at the end of `back()` in BOTH scenes around the cut).
- A card builds up: every stressed word adds or changes one cut piece (a ring pulses, an arrow slams in, a silhouette steps in, a title drops), and the earlier pieces stay. Motion is stepped (`SPY.step(t, 12)`): no smooth glides, except the spotlight.
- The cast (`SPY.agent`, `SPY.lady`) are generic silhouettes. Never draw a known film agent, actor, logo, gun-barrel opening or any real title card. No weapons: tension comes from rings, arrows, a spotlight, an eye, a keyhole, footprints.
- Titles and credits are the reel's own words in its language, short (1-3 words), hand-cut. Keep them inside x 60..1020 and above y 1400; the bottom bars may bleed under the Instagram UI.
- Each reel invents its own props for its story in the same cut-paper language (flat fills, `SPY.paper` with a jagged edge, a thin shadow), like the envelope and the page in the example.

**Example.** `kits/formatos/espias-60/ejemplo/` is a finished 19 s test reel about the microdot (timeline.js, script.txt and `scenes/cartelas.js`: four cards with bar and iris wipes). Read it before writing the first card of a new reel; copy its patterns, not its story.

---
Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226
