# Format: Living-room cartoon (warm flat cartoon in a living room)

targets: mode=guidance motion=4.0 big=0.5 flat_level=1.5 flat_max=0.2 lines_s=8 helpers_s=0.4

These numbers are a starting guess from one test reel (the example in the kit). The tools report them and never fail on them. Code in this kit is written in long lines, so `lines_s` reads low next to paper: compare reels of this format with each other.

**When to use.** "What would happen if...", everyday curiosities, the body and habits, day-by-day stories ("day 1, day 7, day 30"), small domestic humour. It sells a relatable situation at home more than a mechanism: for "how a machine works inside" pick a 3D format.

**Look.** A cosy living room at dusk drawn as a flat cartoon with soft gradients and a faint marbled texture: dark warm-brown wall, blue fabric sofa, framed sunset picture, TV, orange wood floor, lavender rug, floor lamp, floating dust and a warm vignette. Round-headed characters in bright sweaters act every line (pose, face, a jump). One GIANT cream word low in the frame lands on the key word of each beat. The caption sits at the top: words wait dimmed and turn white as they are spoken, and the key word wears a yellow selection box. The camera lives in the room: wide, then a snap push on a face, a reframe onto the sofa.

**Engine and kit.** canvas2d + `kits/formatos/living-cartoon/living_kit.js` (`window.LV`). Read the header of `scenes/living_kit.js` in the project: it lists the room sets, furniture, characters, poses, moods, props, camera and caption options. Each scene draws the whole frame from `back()` in screen space with `LV.stage(K, t, { cam, set, big }, (A, t) => { ...characters and props on A... })`; the stage paints the room, blurs it behind the actors on close-ups, and draws the giant words and the captions, so `reel.json` has `"captions": false`. A finished example (four scenes, pt-BR, "a month without a phone") is in `kits/formatos/living-cartoon/ejemplo/`: copy its `timeline.js` and `scenes/historia.js` into a project after `reel new` to see the whole pattern run.

**Rules.**
- One room per reel, reused: change the layout (`set: 'A'|'B'|'C'`), the time of day (`night`) and the framing, not the whole world. The room is the anchor that makes the format recognisable.
- The character acts on every stressed word: a new pose, a new face, a prop popping in (calendar flip, gauge filling, thought bubble, medal), or a camera snap. Nothing stays frozen for more than about a second: blinks, breathing, steam, dust and the clock run on their own.
- Giant words: one to three words, the key word of the beat, at most one on screen. Keep them short ("DAY 7", "BORED", "NO PHONE?"); long ones shrink to fit 940 px. Screen y 1270 by default, which is above the Instagram buttons.
- Camera: wide (z 1-1.2) for context, `LV.face()` (z 1.6-2.2) for a reaction, back out on the next sentence. Use `snap` on a punch word and `push` on a calm line. Close-ups blur the room automatically.
- Seated characters: on a sofa placed at `LV.FLOOR + 40`, feet at `LV.FLOOR + 70` with `sit: 1`.
- Key content between screen y 470 and 1400 and inside x 60..1020. The caption takes y 250-420: keep bubbles and icons below it (`LV.capBottom(t)`).
- Every reel invents its own props for its story (a fridge, a pillow tower, a piggy bank): draw them with `LV.puff` (soft gradient shapes) so they match the room. The kit's icons are a starting set.
- Original characters only: no known cartoon characters, logos or branded products. Health: explain, never advise; claims in a script you write need a source.

---
Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226
