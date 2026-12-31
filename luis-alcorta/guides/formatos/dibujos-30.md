# Format: Desenho dos anos 30 (1930s rubber-hose cartoon)

targets: mode=guidance motion=10.0 big=3.0 flat_level=1.0 flat_max=0.2 lines_s=8 helpers_s=0.3

These numbers are a starting guess from one test reel (motion 12.3, big 3.7/s: the film grain and flicker add motion on every frame, so judge the frames, not only the score). The tools report them and never fail on them.

**When to use.** Curious stories, facts from another era ("before the alarm clock..."), fables, light humor. It reads as nostalgic and funny; avoid it for serious health or money topics.

**Look.** A black-and-white cartoon of the early sound era, all original: rubber-hose characters with noodle limbs, white four-finger gloves, pie-cut eyes and big shoes; houses, trees, sun and moon with faces; everything breathes on one beat (120 bpm) and moves "on twos" (12 drawings a second). Old film over everything: grain, flicker, scratches, dust, gate weave and a vignette. Iris-out / iris-in between sections, jagged word bursts for sounds (TOC!, TRIIIM!), and the voice on intertitle cards: a black card with a white double rule and art-deco corners, serif words fading in, the key word in italic with a swash underline.

**Engine and kit.** canvas2d + `kits/formatos/dibujos-30/d30_kit.js` (`window.D30`). Read the header of `scenes/d30_kit.js` in the project: backgrounds, title card, cast, faces, gloves, props, marks, iris and film. Draw everything in `back()` (screen space) wrapped in `D30.weave(t)`; every scene's `top()` is `(T, K, t) => D30.top(K, t)` (captions + film), so `reel.json` has `"captions": false`.

**Rules.**
- Grey scale only (`D30.pal`). No colour, ever: it breaks the period look.
- Drive character motion with `D30.tq(t)` (the kit does it inside its cast), and give everything on screen a breath (`D30.breath`): a static prop looks like a modern drawing.
- One gag per beat on the stressed word: a knock, a ring, a pop out of a window, a jump out of the skin (`pose: 'shock'`), a cloud that starts raining. Word bursts (`D30.marks.bang`) are original sounds in the reel's language, one per beat at most.
- The cast is original (`bean`, `kettle`, `clock`, `cloud`, `flower`) and every reel adds its own props in the same style (ink 6-9 px, greys). Never draw anything that resembles a famous cartoon character (no round black ears, no recognisable mouse, cat, duck, sailor or flapper), a real person or a brand.
- One iris per reel, into the payoff or the time jump; call `D30.iris` at the end of both scenes' `back()`.
- Key content above y 1400 and inside x 60..1020; feet, shoes and the ground may run under the Instagram UI.

**Example.** `kits/formatos/dibujos-30/ejemplo/` is a finished 16 s test reel (timeline.js, script.txt, props.js with its own props, curta.js with four scenes). Read it before writing the first scene of a new reel; copy its patterns, not its story.

---
Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226
