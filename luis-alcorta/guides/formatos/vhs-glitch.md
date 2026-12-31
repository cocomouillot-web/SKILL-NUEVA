# Format: VHS glitch (90s home-video tape)

targets: mode=guidance motion=5.0 big=0.8 flat_level=1.5 flat_max=0.3 lines_s=7 helpers_s=0.3

These numbers are a starting guess from one test reel (the example in the kit). The tools report them and never fail on them. Tape noise, tracking and the wobbling picture never stop, so `motion` reads a little high in every reel of this format: judge the beats by eye. Code in this kit is written in long lines, so `lines_s` reads low next to paper.

**When to use.** Memory, the past, childhood, family, "it was never what you thought", mysteries, true stories, then-and-now. It sells nostalgia and unease. For huge numbers or a product demo pick a cleaner format.

**Look.** A family tape from the 90s: soft camcorder footage of rooms, parties, people and props in flat warm colours, with colour bleed, a wobbling picture, head-switching noise at the bottom, tracking bands, a yellowed tint, a date and clock in the corner and PLAY / REC / PAUSE / REW on screen, cut with digital glitches, rewinds and the blue screen. Captions are blocky monospace capitals that snap on word by word with a red/cyan ghost; the key word of each phrase is yellow.

**Engine and kit.** canvas2d + `kits/formatos/vhs-glitch/vhs_kit.js` (`window.VH`). Read the header of `scenes/vhs_kit.js` in the project: it lists every room, person, prop, the tape options, the on-screen display and the captions. Each scene draws the whole frame from `back()` with `VH.stage(K, t, opts, (F, t) => { ... })`: your fn draws the footage on `F` (screen coordinates, hand-held camera applied), then the stage turns it into tape and adds the display and the captions, so `reel.json` has `"captions": false`. A finished example (three scenes, pt-BR, "your memory is not a recording") is in `kits/formatos/vhs-glitch/ejemplo/` with its `script.txt`: copy its `timeline.js` and `scenes/` files into a project after `reel new` to see the whole pattern run.

**Rules.**
- The tape tells the story: the deck mode changes on its word (`osd.mode` 'REC' when something is being recorded, 'PAUSE' to freeze a moment with `pause: t0`, 'REW' with `rew` lines when the past is replayed), a glitch hits on the twist word (`VH.hit(t, t0)` as stage `glitch`), the blue screen or snow marks a jump in time.
- Cuts are tape cuts: `VH.glitch(t, cuts)` as stage `glitch` (blocks and RGB tear), or `snow` / `blue` for a bigger jump. Never a clean fade.
- Life between beats comes free (hand-held camera, noise, the clock and the tape counter); add one more per scene: someone waves or cheers, candles flicker, balloons sway, the camera slowly zooms (`cam.z`).
- Draw big and simple: the tape softens everything, so small text and thin lines disappear. Props at least 120 px, labels at least 60 px. Use `VH.title` (camcorder title lettering) or a cassette label for words inside the footage.
- Key content between y 470 and 1480, inside x 60..1020; the date sits bottom-left and the deck mode top-left, keep them clear.
- Generic everything: invented people, rooms, tapes and devices. No real brands on the cassette, the TV or the camcorder, no real shows or films on the screens.
- Numbers show with the reel's separators: `VH.fmt(1250)` gives "1.250" (pass `{lang: 'en'}` for "1,250"). The date and clock are fiction: pick ones that fit the story.
- Each reel invents its own footage (the example films a birthday party and two TVs showing two versions of it): the kit's rooms and props are a starting set, not the reel.

---
Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226
