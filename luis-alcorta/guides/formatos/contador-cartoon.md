# Format: Contador cartoon (flat cartoon with a repetition counter)

targets: mode=guidance motion=4.5 big=0.3 flat_level=2.0 flat_max=0.35 lines_s=6 helpers_s=0.1

These numbers are a starting guess from one test reel (the example in the kit). The tools report them and never fail on them. The kit's code is written in long lines, so `lines_s` reads low next to paper: compare reels of this format with each other. Between ticks the format is calm on purpose (one room, one prop, a character acting); the energy comes from the counter and the scene change on every repetition.

**When to use.** Any script built on a count of repetitions or steps: "you do X five times a day", "the 4 times your body…", "3 things that happen when…", daily habits, the body, small curiosities told with humour. The counter is the spine: if the script has no list of times or steps, pick another format.

**Look.** Warm flat cartoon with soft gradients and soft shadows: cosy rooms (night bedroom with a moon window, a sunny room, a warm wooden room, a pale clinic, a dark party, a deep-blue microscope view, a spotlight), a round-headed character with big white eyes and a cowlick, organs and objects with cute faces (brain, heart, drop, cube, bean, cell, tooth…), friendly props (loading bar, calendar ticking days, clock, battery, stamp label, speech bubble, crowd of small people, "send to" panel). Top-left, a dark pill with a gold border shows **×1, ×2 … ×5**. Captions are white words at the top that light up as they are spoken; upcoming words wait dimmed and soft; one key word per phrase gets a gold selection box with two handles.

**Engine and kit.** canvas2d + `kits/formatos/contador-cartoon/contador_kit.js` (`window.CC`). Read the header of `scenes/contador_kit.js` in the project: it lists every room, the character's poses and moods, faces, props and options. Each scene draws the whole frame from `back()` in screen space with `CC.stage(K, t, { room }, (K, t) => { ... })`; the stage paints the room, applies the scene camera (`cam` + `kick()`), and draws the top band, the counter and the captions, so `reel.json` has `"captions": false`. A finished example (six scenes, pt-BR, "five yawns a day") is in `kits/formatos/contador-cartoon/ejemplo/`: copy its `timeline.js` and `scenes/historia.js` into a project after `reel new` to see the whole pattern run.

**Rules.**
- One repetition = one tick = one new scene. Put `window.CC_COUNT = [[time, n], ...]` in `timeline.js` with the time of the word that names each repetition ("primeira", "segunda", "third"…). The hook may show the total first (×5) and then count from ×1. The tick pops a big badge in the middle that flies into the pill: don't land anything important under it in the 0.8 s after a tick.
- Cut on the short word before the ordinal ("A primeira", "E a quinta") so it isn't left alone in the previous scene (see `hxCut` in the example). Scene start times must be constants in `timeline.js`: scene files load before `TIMELINE()` runs, so `sceneStart()` is still 0 at load time.
- Each scene changes the room or the point of view and brings one invented prop for this line (a brain loading like a slow computer, a battery draining after lunch). The character acts every phrase: pose with `CC.pose(t, [[t0, 'pose'], ...])`, mood with `CC.moodAt`. Faces on organs and objects carry the feeling.
- Key content between y 600 and 1450 and inside x 60..1020; the character's feet sit at about y 1560 (the floor line is y 1390). Captions own y 280-460; the counter pill sits at x 64, y 548.
- Health and the body: explain, never advise. A cute organ can say what happens, never what to take or do. Figures need a source; an illustrative number says so on screen.
- Generic names only on screen and in the "send to" panel; no real brands, apps, channels or accounts.
- Numbers on props show with the reel's separators; text that must be read is at least 40 px.

---
Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226
