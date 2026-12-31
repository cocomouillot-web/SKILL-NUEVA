# Format: Neon (neon signs at night)

targets: mode=guidance motion=4.5 big=0.4 flat_level=2.0 flat_max=0.1 lines_s=7 helpers_s=0.3

These numbers are a starting guess from one test reel (the example in the kit). The tools report them and never fail on them. Code in this kit is written in long lines, so `lines_s` reads low next to paper: compare reels of this format with each other.

**When to use.** Tech, money, nightlife, bold statements, rankings and "top 3" lists, short punchy facts. It sells a mood (night, city, excitement) more than a mechanism: for "how it works" pick a calmer format.

**Look.** A dark brick or concrete wall at night, or a rainy city street. Glass-tube signs flicker on with a buzz, tube-line icons and characters, marquee bulbs that chase, signs swinging on chains. Real bloom, coloured light spilling on the bricks, every sign mirrored in a wet floor. Pink, cyan and yellow on near-black. Captions are neon lettering (rounded tubes) that switch on word by word, one key word in pink.

**Engine and kit.** canvas2d + `kits/formatos/neon/neon_kit.js` (`window.NE`). Read the header of `scenes/neon_kit.js` in the project: it lists every primitive, icon, character, background and option. Each scene draws the whole frame from `back()` in screen space with `NE.stage(K, t, opts, (L, t) => { ... })`; the stage paints the wall or street, adds bloom, spill and reflection, and draws the captions, so `reel.json` has `"captions": false`. A finished example (four scenes, pt-BR, "the first neon sign") is in `kits/formatos/neon/ejemplo/`: copy its `timeline.js` and `scenes/historia.js` into a project after `reel new` to see the whole pattern run.

**Rules.**
- Signs switch on, they don't fly. Things appear by flickering on (`NE.flick`) on their word, by a tube drawing itself (`reveal`), by a sign dropping on chains (`NE.hang`), or by a power cut between scenes (`NE.power` as the stage `power`). Life between beats: chasing bulbs, swinging signs, a walking tube figure, rain, a slow camera, an animated icon.
- Each reel still invents its own signs and props (a tower, a lab tube, a bent tube): the kit's icons are a starting set, not the reel.
- One focus per beat: the newest sign is the one that just lit. Older signs keep buzzing. More than about eight lit signs at once turns the bloom into fog.
- Lettering: one to three words per sign, at least 60 px. `round` for words, `block` for labels and vertical stacks, `script` for one elegant word.
- Key content between y 470 and 1480 and inside x 60..1020. The floor line sits at y 1540 by default; its reflection may sit under the Instagram buttons, which is fine because it only repeats what is above.
- Generic names only: "BAR", "Café", "HOTEL" are fine; no real brands, venues or logos. No gambling or drinking as a message (a cocktail icon is decoration).
- Money: compare and tell, never advise. An illustrative figure says so on screen.
- Numbers show with the reel's separators: `NE.fmt(1250)` gives "1.250" (pass `{lang: 'en'}` for "1,250").
- Rain and the city backdrop cost render time; use them in one or two scenes, not all.

---
Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226
