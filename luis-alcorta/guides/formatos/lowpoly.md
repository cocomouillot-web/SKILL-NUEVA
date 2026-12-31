# Format: Low poly pastel (faceted pastel vignettes)

targets: mode=guidance motion=3.5 big=0.3 flat_level=2.0 flat_max=0.2 lines_s=6 helpers_s=0.2

These numbers are a starting guess from one test reel (the example in the kit: motion 3.6, big 0.27/s, flat 10 %). This is a calm format on purpose: the motion comes from the orbit and the pops, not from fast cuts. The tools report the numbers and never fail on them.

**When to use.** Nature and simple science, cycles (water, seasons, day and night), places and journeys, "how this works" told calmly and beautifully. Anything you can show as a small floating scene. For dense data or a fast hook-heavy reel pick another format.

**Look.** Small faceted 3D vignettes floating on a soft pastel backdrop (peach, mint, lilac, sky, dusk or night): a round island with a grass top and an earth-and-rock cone underneath, cone and round trees, snowy mountains, clouds made of a few icosahedrons, a sea whose triangles wave, planets with rings, little people, birds and boats. Every surface is flat-shaded triangles in pastel colours, lit by a warm soft key with gentle shadows; white faceted confetti drifts behind. The camera ORBITS all the time. Captions are the kit's own: rounded Nunito words in the palette's dark ink rising in one by one, said words dim, and the key word in a white-on-accent pill. Labels are white pills with a dot and a short stem.

**Engine and kit.** stage3d + `kits/formatos/lowpoly/kit/lowpoly.js` (with `base.js`), copied into `scenes/kit/` by `reel new`. Read the header of `scenes/kit/lowpoly.js`: models (`L.isle`, `L.tree`, `L.rock`, `L.bush`, `L.mountain`, `L.cloud`, `L.house`, `L.sea`, `L.planet`, `L.sun`, `L.gem`, `L.heart`, `L.person`, `L.bird`, `L.boat`, `L.mesh` for any geometry in the look, `L.particles`), motion (`L.pop`, `L.grow`, `L.bob`, `L.fade`, `L.tint`), `L.frame` palettes, camera (`L.orbit`, `L.sweep`) and HUD (`L.label`, `L.big`, `L.chip`). Each scene builds its own group in `init` (`S = L.group(ctx)`, models added to it), and in `update` returns unless `L.show(S, t, spec)`; then `L.frame(ctx, t, { pal })` and set every pop/position as a function of t. `spec.o` is ignored (hard cuts, each beat owns the stage). `reel.json` has `"captions": {"off": true, "keys": [...]}`; key words can also come from `plan.js` (`return { beats, keys }`).

A finished example (six beats, pt-BR, "the water cycle") is in `kits/formatos/lowpoly/ejemplo/`: after `reel new`, copy its `plan.js` and `scenes/*.js` (not the kit) into a project, put its `script.txt` in place, run `tts.py --estimate` (or the real voice), and render. `scenes/ciclo.js` shows a shared helper (a sea island and a river ribbon).

**Rules.**
- One vignette per idea, popped in on its word (`L.pop(obj, L.k(t, spec.cue('word', .2), 0.7))`). Hard cuts between vignettes, a new palette when the idea changes (warm = heat, lilac = cold, mint = nature, sky = weather).
- The camera never stops orbiting, and it changes framing on the stressed words (`L.sweep` keys on cues: wide → close → wide).
- Particles carry the invisible process (vapour, rain, flow, seeds): `L.particles` with one instanced mesh per kind.
- Build 3+ models of your own for THIS script with `L.mesh` (any three.js geometry gets faceted and flat-shaded) and groups.
- Pastel, not grey: keep colours from `L.C` / the palette, never pure white surfaces in the sun (they bloom); clouds are the exception.
- Frame with air around the vignette: distance ≈ 3.3 x the width to fill at fov 30 (an island r 9 needs ~55-70).
- Key content between y 470 and 1400, inside x 60..1020; labels anchored below or beside the object so they never climb into the captions.
- Cost: light scenes; a 20 s reel renders in well under a minute at 1080x1920.

---
Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226
