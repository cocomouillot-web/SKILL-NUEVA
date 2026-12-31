# Format: Miniatura tilt-shift (toy-city timelapse)

targets: mode=guidance motion=12.0 big=4.0 flat_level=2.0 flat_max=0.2 lines_s=4 helpers_s=0.2

These numbers are a starting guess from one test reel (the example in the kit: motion 13.2, big 4.9/s, flat 0 %). Timelapse traffic keeps the motion number high on its own: judge the beats by eye. The tools report the numbers and never fail on them.

**When to use.** How a city works, traffic and rush hour, crowds, where people go at each hour, a whole day (or a construction) in seconds, "what happens at 6 pm". The city does the explaining and the clock is the story. For a single object or a mechanism pick a studio format; for a handmade diorama on a table use `maqueta`.

**Look.** A whole city photographed from high above through a tilt-shift lens so it looks like a toy model: a sharp band across the middle and strong blur above and below, punchy saturated colours, bright roofs (white, grey, terracotta, teal, the odd pool), tiny cars and people racing in fast motion, the sun crossing the sky so shadows swing round, and at night lit windows and red / white light trails. A racing clock chip sits top left (sun or moon, "TIMELAPSE" with a blinking red dot). Captions are the kit's own: Barlow Condensed caps in white with a hard shadow, the key word on a slightly tilted yellow tape. Tags are white (or coloured) tapes on a stem; big numbers on a black tape with a yellow sub label.

**Engine and kit.** stage3d + `kits/formatos/miniatura-tiltshift/kit/mini.js` (with `base.js`), copied into `scenes/kit/` by `reel new`. Read the header of `scenes/kit/mini.js`: the shared city (`M.P` places: plaza, park, stadium, avenue, crossing, parking, site, tower; `M.CITY` grid), `M.frame` (hour, traffic, speed, jam, crowd, people, lens, sat), `M.clock` / `M.fmt`, `M.grow` (the construction tower and crane), `M.ring` ground markers, camera (`M.cam`, `M.glide`, `M.drift`) and HUD (`M.timer`, `M.tag`, `M.big`). Every scene calls `M.world(ctx)` in `init`; in `update` it returns unless `M.own(t, spec)`, then calls `M.frame(ctx, t, {...})` with this beat's hour and settings. The city lives in absolute coordinates (metres), `spec.o` is ignored. `reel.json` has `"captions": {"off": true, "keys": [...]}`; key words can also come from `plan.js` (`return { beats, keys }`).

A finished example (six beats, pt-BR, "one day of a city in twenty seconds") is in `kits/formatos/miniatura-tiltshift/ejemplo/`: copy its `plan.js` and `scenes/*.js` (not the kit) into a project after `reel new`, put its `script.txt` in place, run `tts.py --estimate` (or the real voice), and render.

**Rules.**
- The clock is the spine: every beat has its own hour range (`M.clock(t, spec, h0, h1)`) and the hour jumps on the cut. Show `M.timer` in every beat.
- Each stressed word changes the city: traffic fills (`traffic`), the avenue jams (`jam`), people gather (`crowd`), windows light up (hour past 18:30), the tower grows (`M.grow`). Mark the place with `M.ring` + `M.tag` on its word.
- Keep the miniature illusion: camera high (elevation 45-70), long lens (fov 18-26), the lens band on the subject (`lens: { y }` 0 top .. 1 bottom). Never fly low between buildings.
- Hard cuts between beats; inside a beat a slow glide or push (`M.glide` keys on cues). The fast motion is the city, not the camera.
- Key content between y 470 and 1400, inside x 60..1020; the clock chip owns the top left corner, big numbers sit at y ~1100-1200.
- Real figures (hours, counts) only when sourced; the city itself is invented, never say it is a real place.
- Cost: ~2 000 instanced objects plus two blur passes; a 20 s reel renders in about 20-30 s at 1080x1920.

---
Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226
