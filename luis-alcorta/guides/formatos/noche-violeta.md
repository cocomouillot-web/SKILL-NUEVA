# Format: Noche violeta (violet night)

targets: mode=guidance motion=3.6 big=0.9 flat_level=2.0 flat_max=0.25 lines_s=5 helpers_s=0.2

These numbers are a starting guess from one test reel (the example in the kit). The tools report them and never fail on them. A reel in this look is calm on purpose: the snow-like dust, twinkling stars, the breathing halo and the floating props carry the life between beats. Code in this kit is written in long lines, so `lines_s` reads low next to paper.

**When to use.** The mind, tech and AI, habits, sleep, curiosities and "did you know" questions that make people think. It sells a gentle, intimate mood (late at night, alone with a thought) more than energy: for loud numbers or rankings pick another format.

**Look.** A violet or blue night sky full of stars and drifting dust specks. In the middle, a soft circle of light with faint rings, and ONE flat vector object floating in it: tarot-like cards that flip, a head made of a constellation, a tear-off calendar, a phone with switches, a chat window that types, a person made of tiny chat bubbles. A cute character with a round face sits at a desk with a laptop, a lamp and a mug. A dark pill with glowing letters names the object. Captions at the top in Figtree: words appear as they are spoken, the newest word bold white, earlier ones soft lilac, and the key word wears a design-tool selection box with corner handles.

**Engine and kit.** canvas2d + `kits/formatos/noche-violeta/night_kit.js` (`window.NV`). Read the header of `scenes/night_kit.js` in the project: it lists every prop, icon, option and the character. Each scene draws the whole frame from `back()` in screen space with `NV.stage(K, t, opts, (K, t) => { ... })`; the stage paints the sky, stars, halo and dust, applies the camera and draws the captions, so `reel.json` has `"captions": false`. A finished example (four scenes, pt-BR, "your brain decides before you") is in `kits/formatos/noche-violeta/ejemplo/`: copy its `timeline.js` and `scenes/historia.js` into a project after `reel new` to see the whole pattern run.

**Rules.**
- One object floats in the light at a time; it pops in with a spring (`NV.pop`) on its word and keeps a slow float (`NV.float`). Older objects step aside smaller or leave at the cut. Each stressed word changes something: a card flips, a switch turns on, a calendar page flips, a star joins the constellation, the character's face changes.
- Each reel still invents its own objects for its script (an hourglass, a mirror, two easels...): the kit's props are a starting set, not the reel. `NV.ICON.mything` adds an icon; draw new props with the same flat style (cream, violet, gold, teal, soft shadow, rounded corners).
- Pill labels: one to three words, caps, above the object, under the caption block (`NV.capBottom(t)`). One pill at a time.
- Change the sky between scenes (`violet`, `indigo`, `plum`, `teal`, `blue`) to mark a new section; cut on the first word of a sentence. The stars stay in place across cuts, so a cut feels like the object changing, not the world.
- Key content between y 470 and 1480 and inside x 60..1020. The desk top sits at y 1440 by default.
- Generic UI only: "Chat", "Ajustes", no real app names, logos or brand colours. Never draw a real person.
- Health and money: explain, never advise. A figure you show on screen comes from the script and its source.

---
Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226
