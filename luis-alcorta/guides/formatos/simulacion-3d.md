# Format: Simulação 3D (low-poly system simulation)

targets: mode=guidance motion=8.0 big=2.5 flat_level=2.0 flat_max=0.2 lines_s=7 helpers_s=0.2

These numbers are a starting guess from one test reel (the example in the kit: motion 10.1, big 3.2/s, flat 0 %, 7.1 lines/s). The tools report them and never fail on them. Code in this kit is written in long lines, so `lines_s` reads low: compare reels of this format with each other.

**When to use.** Anything that is really a system of many agents: traffic, queues, crowds, cities, why things jam and how they flow, "what happens if everyone does X at once". The explanation is the system running, not a diagram of it. For one object or one mechanism pick a studio format.

**Look.** A low-poly world at sunset: a purple-to-orange sky with a low sun, long shadows, a multi-lane highway with lamp posts, hundreds of blocky cars with glowing tail lights, farmland and blossom trees, a roundabout, a stadium with thousands of tiny people. Flat colours, no textures beyond road paint and crop rows. White Figtree captions on the sky, the word being said bright, said words dimmed, one key word in a white outlined box. White pills (chips and pinned tags) for the few labels.

**Engine and kit.** stage3d + `kits/formatos/simulacion-3d/kit/sim.js`, copied into `scenes/kit/` by `reel new`. Read the header of `scenes/kit/sim.js`: it lists the world, the traffic model, crowds, the roundabout, sky presets, camera helpers, HUD and captions. Every scene calls `S.world(ctx)` in `init`; in `update` it returns unless `S.own(t, spec)`, then calls `S.frame(ctx, t, { sky })` and fills the world (`S.traffic`, `S.roundabout`, `S.crowd`). The world is shared and lives in absolute coordinates (metres), so `spec.o` is ignored. `reel.json` has `"captions": {"off": true, "keys": [...]}` because the kit draws its own captions; list the key words in `keys`. A finished example (six beats, pt-BR, "why the other lane always moves") is in `kits/formatos/simulacion-3d/ejemplo/`: copy its `plan.js` and `scenes/*.js` (not the kit) into a project after `reel new`, put its `script.txt` in place, run `tts.py --estimate`, and render.

**Rules.**
- The system does the explaining. Each stressed word changes the system: a lane wakes up, a queue fills with brake lights, a wave rolls back, a gate opens, fans stand up. Don't explain with text cards.
- Lane speeds are schedules cued on words (`v: [[t, v], ...]`), and the same lane objects are reused in every highway beat, so the world stays continuous across cuts. Put them in one shared helper file of the reel (the example's `scenes/estrada.js`).
- The camera always flies: high wide → chase → drone → top view. Hard cuts on words (`transition: 'cut'` in `plan.js`). Change the camera language on every cut.
- One marked agent at a time (the hero car with its ring, or `hi` people in a crowd) so the eye knows where to look. At most two pills on screen.
- Keep the sun out of the centre of the frame and off the captions: `sun: [azimuth, elevation]` in `S.frame`. A low sun (elevation 4-8) gives the look; top views need it higher (20-30) or shadows streak.
- Key content between y 470 and 1400 and inside x 60..1020; chips default to y 590 (under the captions).
- Real figures only when sourced; illustrative counts say so. No brands on cars, signs or stadiums.
- Cost: the world has a few thousand instances; a 20 s reel renders in about a minute at 1080x1920.

---
Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226
