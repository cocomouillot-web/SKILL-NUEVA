# Format: Isometric world (floating isometric dioramas)

targets: mode=guidance motion=3.0 big=0.5 flat_level=1.0 flat_max=0.5 lines_s=9 helpers_s=0.5

These numbers come from one test reel (how a parcel arrives in one day, 20.7 s). The tools report them and never fail on them: judge the frames.

**When to use.** How a business, a service or a system works; the journey of a product from A to B; logistics, cities, offices, factories, shops, money or people moving around a place. Anything you would explain with a tiny model of the place. Pick `maqueta` instead for a real 3D scale model with depth of field; this format is flat-shaded vector isometry, pastel and clean, like an explainer illustration.

**Look.** A floating diorama: a thick off-white slab with a faint tile grid, a soft shadow under it, on a pastel vertical gradient (lilac → peach; tint it per scene: blue for indoors, mint for a factory, `night` for deep indigo with stars and a moon). Solid blocks in pastel inks (`IS.pal`: mint, peach, lilac, butter, sky, rose, leaf, grey) with three-tone face shading and soft cast shadows, coral as the only accent. No outlines, no textures. Tiny people walk, vehicles drive, robots loop, dots flow along floor paths. White pill labels on thin stems, coral bubbles for numbers and questions. Captions: Space Grotesk 700 in ink, top left, the key word EXTRUDED in coral 3D letters.

**Engine and kit.** canvas2d + `kits/formatos/isometrico/iso_kit.js` (`window.IS`). Read the header of `scenes/iso_kit.js`. Captions come from `IS.captions(K, t, { ink })` in each scene's `top()` (`reel.json` has `"captions": false`); on night scenes pass `ink: '#ffffff'` (or `IS.mix(IS.pal.ink, '#ffffff', night)`). `PHRASES` in timeline.js sets the emphasis.

**How a reel is built.**
- One diorama per beat (one sentence or two), 3-5 dioramas per reel. Each scene: `back` = `IS.bg(K, t, {...})`, `draw` = `IS.view({...})`, `IS.begin(K)`, add pieces, `IS.end(K)` (pieces are depth-sorted for you), `top` = captions.
- Camera: `IS.view({ yaw: 45 + IS.turn(...).yaw + small sway, s, cy })`. A 7x6 slab fits at `s` ≈ 124-130, an 8x7 slab at ≈ 112; `cy` ≈ 920-940 keeps the diorama between the captions and the Instagram caption zone.
- Transition = the turntable: `const tr = IS.turn(t, S0, S1, { first | last })`, add `tr.yaw` to the yaw, multiply `s` by `tr.k` and `K.globalAlpha` by `tr.a`. Scene bounds come from the cut constants in timeline.js (sceneStart/sceneEnd are NOT ready while scene files load). Cue a soft `whoosh` 0.25 s before each cut.
- The place BUILDS on the words: the slab pops, the road unrolls (`IS.floor(..., { from: 'x', in })`), blocks DROP (bounce + shadow), GROW from the floor (`how: 'grow'`, good for buildings and bars) or POP. Each stressed word adds one piece or changes one: a parcel lands, a robot arrives, a label pops, a ring pings, windows light up (`grid.lit`), a counter in a bubble rolls.
- Keep life everywhere: cars loop on the road (pop them in/out at the slab edge so they never float), people walk (`IS.walk` + `IS.person({ walk: 1 })`), robots loop the aisles, belts run (draw moving stripes in a `face` callback), dots flow along paths, the camera sways ±2°.
- Invent the reel's own props from boxes, cylinders and `face` decals (a parcel with tape, a conveyor, a label gate, a rack of boxes); the kit gives the primitives, not the objects.
- A closing beat can come back to the first diorama (same place, new light): it reads as a story that closes.

**Rules.**
- True isometric look: never mix perspective, never rotate pieces by odd angles; vehicles and robots use dir 0/90/180/270 (`Math.round(walk.dir / 90) * 90`).
- Visible faces are `+x`, `+y` and `top` at the default yaw: put doors, windows and decals there. Keep the hero piece in the front aisle: tall pieces in front hide what is behind them.
- Pastel inks + coral accent only; one coral focus at a time. Labels ≥ 40 px, bubbles 52-72 px.
- Generic places only: no real brands, logos, store names or recognisable buildings.
- Numbers on labels must be real or clearly illustrative; round them honestly.

---
Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226
