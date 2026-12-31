# Format: Ciência em branco (white lab-notebook science)

targets: mode=guidance motion=3.0 big=0.4 flat_level=2.0 flat_max=0.35 lines_s=6 helpers_s=0.2

These numbers are a starting guess from one test reel (the example in the kit) and from the kind of reel it is modelled on (motion about 3.2, big 0.4, 39 % flat). The tools report them and never fail on them. Code in this kit is written in long lines, so `lines_s` reads low next to paper: compare reels of this format with each other.

**When to use.** A study or an experiment told simply: training, sleep, food, the body, habits, sport. Two groups compared, a number that changed, how long something takes. It works when there is a real source to put in the header.

**Look.** A clean white page with a soft grid, a dark navy header with a mono kicker ("CORPO EM DADOS"), the study line under it (author, year, length) and a topic tag at the right that changes per beat. Captions live in the header: Figtree, centred, the words being said in white, older words of the phrase in grey, the key word inside a blue selection box with corner handles. Below the header: two flat outlined athletes (teal tank top with a sweatband, coral tee with a bun) that curl, press, rest, sit on a bench, flex and cheer, with a warm glow on the working muscle, plus white data cards: rep counters, stopwatches, staircase bars, battery, A-vs-B, stat cards, stamps.

**Engine and kit.** canvas2d + `kits/formatos/ciencia-blanca/science_kit.js` (`window.CB`). Read the header of `scenes/science_kit.js` in the project: it lists every pose, prop, card and option. Each scene draws the whole frame from `back()` in screen space with `CB.stage(K, t, { tag }, (K, t) => { ... })`; the stage paints the grid page, applies the camera (with a slow handheld drift), draws the header and the captions, so `reel.json` has `"captions": false`. Set `CB.head = { kicker, study }` once per reel. A finished example (six scenes, pt-BR, "rest between sets") is in `kits/formatos/ciencia-blanca/ejemplo/`: copy its `timeline.js` and `scenes/estudo.js` into a project after `reel new` to see the whole pattern run.

**Rules.**
- The header study line is a real source the user gave or that you cited in `sources.md` (author, year, length). Never invent a study. A demonstration number that is not from the source says so on screen, or stays a visual (a set of reps, a timer counting) rather than a result.
- Explain, never advise: the athletes show what a study measured, they never tell the viewer how much to train, eat or sleep.
- One focus per beat: the newest card pops in on its word, older cards stay and keep moving (timers run, reps count, bars fill). Two to four cards on stage at most.
- Characters act every phrase (curl on effort words, rest or sit on pauses, flex or cheer on results). Use A and B for the two groups and keep the colours consistent across the reel (pills, boxes and timers in the group's colour).
- Key content between y 580 and the floor line at y 1430, inside x 60..1020. Below the floor stays empty grid on purpose: it is where Instagram's buttons and caption sit.
- Change the topic tag on each new section (`tag`, `tagT` for its pop). Cuts slide the page sideways (`shift: CB.push(t, cut)`, alternate the side with `-1080`) with a whoosh.
- Numbers show with the reel's separators: `CB.fmt(9.6, 1)` gives "9,6" (pt/es) or "9.6" (en).

---
Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226
