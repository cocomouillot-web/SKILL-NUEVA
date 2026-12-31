# Format: Carrera en carriles (three-lane race)

targets: mode=guidance motion=3.8 big=0.3 flat_level=1.5 flat_max=0.3 lines_s=10 helpers_s=0.3

These numbers are a starting guess from one test reel (the example in the kit). The tools report them and never fail on them. One long race scene with steady running reads calm on `motion`: the lanes always move, so judge the frames.

**When to use.** Comparing two or three options, habits, strategies or people over the same stretch of time: who keeps going, who gives up, who falls, who gets there. Works for any "same start, different ending" story (study methods, saving vs spending, three diets explained, three ways to learn). Not for a single mechanism or a list of facts.

**Look.** Black background. Two or three rounded lane panels stacked in the middle of the frame, each a side view of its own course: a red running track with blue padded walls and floodlights, a city street, a suspension bridge, a pine forest, a desert with mesas and cactus, a stadium at sunset. Each lane has one white stick runner with a coloured headband whose tails flutter, and a small dark label chip with a coloured dot. The landscape scrolls by in parallax and changes as the race goes on; all skies sink from a pale afternoon to a deep sunset together. A big amber distance counter ("KM 12", or "DIA 63") with a progress strip rides on top, white Figtree captions with one amber key word sit under it, and the end is a dark text plate in amber.

**Engine and kit.** canvas2d + `kits/formatos/carrera-carriles/race_kit.js` (`window.CR`). Read the header of `scenes/race_kit.js` in the project: it lists the race object, lane fields, runner modes, biomes and helpers. Every scene draws the whole frame from `back()` in screen space with `CR.race(K, t, RACE)`; the kit paints the lanes, counter, captions and plate, so `reel.json` has `"captions": false`. Build ONE race object for the whole reel and give it to every scene: the runners never jump at a cut, and the cuts only reset the caption phrases. A finished example (pt-BR, three ways to learn the guitar over a year) is in `kits/formatos/carrera-carriles/ejemplo/`: copy its `timeline.js` and `scenes/historia.js` into a project after `reel new` (delete `scenes/inicio.js`) to see the whole pattern run.

**Rules.**
- Lane labels come from the script, one or two short words, uppercase. Three lanes at most; two lanes give bigger runners.
- Every lane ends differently, and each ending lands on its word: `keys` switch the runner's mode on that word (`tired`, `kneel`, `sit`, `fall`, `crawl`, `walk`, `cheer`), `result` slaps a verdict tag, `finish` brings the line and tape to the runner on the word.
- One focus at a time: `focus` dims the lanes you're not talking about. For the verdict, `weights` grows the winning lane (its runner gets bigger) and shrinks the others.
- The counter is the race clock: kilometres, days, months, years, hours. Pick the unit the script counts in, and a two-line `kicker` in the reel's language. Real figures only if they're in the script.
- Keep each lane's course changing (two to six biomes, `seg` sets how fast). Speed lines, bubbles ("...", "?!", a number), sweat, dust, dizzy stars and confetti give the lanes life between beats.
- The last line goes on the `plate` (and `CR.capHide` hides the caption under it). No sign-off unless asked.
- Health, money, sport: compare and tell, never advise or promise results. No real athletes, brands or event names on the chips.
- Key content between y 440 and 1560 and inside x 40..1040 (lanes are backgrounds: the runner sits at 42 % of the lane width, clear of the Instagram buttons).

---
Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226
