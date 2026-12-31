# Format: Mundo de voxels (voxel world)

targets: mode=guidance motion=5.5 big=0.8 flat_level=2.0 flat_max=0.2 lines_s=6 helpers_s=0.2

These numbers are a starting guess from one test reel (the example in the kit: motion 5.8, big 0.85/s, flat 0 %). The tools report them and never fail on them. Code in this kit is written in long lines, so `lines_s` reads low: compare reels of this format with each other.

**When to use.** Anything that is a sequence of places or steps you can BUILD: how something is made (from the field to the table), how a city or a system grows, ecology, games and technology, numbers that stack up. Each step gets its own little floating island, so it shines for journeys and "first this, then that" explanations. For a single machine seen up close pick a studio format.

**Look.** A world made of little 3D cubes floating in a bright sky with cube clouds and a cube sun: chunky islands with a lime-green turf, terracotta and mauve layers underneath that taper to a jagged point, cube trees, houses, towers, water that bobs. Soft daylight (or sunset / night / space presets), every cube with a crisp darker edge. Things ASSEMBLE from falling cubes on their word and CRUMBLE into cubes when they leave. The format's own character is BLOCO: a stocky cube mascot with a cream head, an orange top, a dark visor with two glowing square eyes, a blue shirt and a little antenna; it walks, waves, jumps, carries and points. Captions are the kit's own: each word sits on a dark block tile that drops in when said, the key word of a group becomes a yellow block. Chips, tags and counters are dark blocks with a coloured square.

This look is generic voxel art made for this skill. Never copy any game's look, block textures, names, items or characters, and never call it after a game.

**Engine and kit.** stage3d + `kits/formatos/voxel/kit/voxel.js` (with `base.js`), copied into `scenes/kit/` by `reel new`. Read the header of `scenes/kit/voxel.js`: models (`V.island`, `V.tree`, `V.house`, `V.tower`, `V.road`, `V.water`, `V.car`, `V.cloud`, `V.text` cube letters and numbers, `V.rows` ASCII models, `V.model` raw cube lists, `V.merge`), drawing (`V.draw` with build / crumble / tint / hide / parent matrix), `V.bits` bursts, `V.cursor`, `V.bloco`, `V.frame` skies, camera helpers (`V.iso`, `V.hop`, `V.drift`) and HUD (`V.tag`, `V.chip`, `V.counter`). Every scene calls `V.world(ctx)` in `init`; in `update` it returns unless `V.own(t, spec)`, then calls `V.frame(ctx, t, { sky })` and draws its models (immediate mode: every model is redrawn every frame as a pure function of t). Units are cubes (+Y up), `spec.o` is ignored. `reel.json` has `"captions": {"off": true, "keys": [...]}` because the kit draws its own captions; list the key words in `keys`.

A finished example (seven beats, pt-BR, "the journey of a bread roll") is in `kits/formatos/voxel/ejemplo/`: copy its `plan.js` and `scenes/*.js` (not the kit) into a project after `reel new`, put its `script.txt` in place, run `tts.py --estimate` (or the real voice), and render. Its `scenes/pao.js` shows how to build your own models (bread, wheat, windmill, oven) from cube lists.

**Rules.**
- One island per step, built on the word that names it (`V.buildK(t, spec.cue('word', .2), 0.6)`). Hard cuts between islands (`transition: 'cut'` in `plan.js`) and a fresh build at the start of every beat.
- Build 3+ models of your own for THIS script (a cube bread, a windmill, a phone, a heart): `V.model` from a loop or `V.rows` from ASCII. Stock models (trees, houses) are scenery, never the idea.
- Something builds, crumbles, bursts or turns colour on every stressed word. Moving parts (sails, wheels, water, BLOCO) keep the hold alive.
- BLOCO appears in most beats doing the verb (carrying, kneading, pointing, jumping on the payoff). One BLOCO on screen.
- Frame the whole island with sky around it: camera distance ≈ 3.4 x the width you want to fill at fov 30 (a 16-cube island at 3/4 needs 70-78). Always drift (`V.drift`), change azimuth or elevation inside the beat.
- Key content between y 470 and 1400 and inside x 60..1020; chips at y ~1290, counters at y ~1250; at most two tags at once.
- Numbers as giant cube digits (`V.text`) or the counter; real figures only when sourced, or count things the reel itself shows.
- Keep white materials off pure white (the bloom catches them): use `#ccd3dd`-ish greys for plates and walls.
- Cost: a few thousand cubes per frame; a 20 s reel renders in a few minutes at 1080x1920.

---
Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226
