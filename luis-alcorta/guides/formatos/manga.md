# Format: Manga (black-and-white manga page)

targets: mode=guidance motion=1.5 big=0.2 flat_level=0.6 flat_max=0.4 lines_s=8 helpers_s=0.5

Guidance only: these numbers come from one test reel (motion and flat measured on it, see the test notes).

**When to use.** Everyday science and habits told as a small drama: why your body does something, what happens when you do X, a mistake everyone makes, a twist ending. It works when the script has a reaction in it (shock, relief, regret). Funny and emotional at once; it reads as "a page of a manga".

**Look.** Ink and paper only, no colour: warm white paper with a faint print grain, slanted panels with thick ink borders and white gutters, dot screentones (flat or fading), radial focus lines and parallel speed lines, white impact bursts, gloom lines, sweat drops and shock marks. One original cast drawn in a manga way: big glossy eyes with highlights, spiky / bob / long / short hair, eight expressions (calm, smile, grin, shock, angry, sleep, tired, cry) that blink and breathe by themselves. Hand-lettered sound effects (Anton, white with a thick ink edge, jittered letters), speech, shout and thought balloons. The spoken line sits in a narration box at the top, the key word white on a black slash. Distinct from `hq` (no colour, no Western comic halftone dots in CMY, no caption cards in yellow): this is Japanese-style black and white with screentones and focus lines.

**Engine and kit.** canvas2d + `kits/formatos/manga/manga_kit.js` (`window.MA`). Read the header of `scenes/manga_kit.js`: page layouts (`MA.layout('full'|'two'|'three'|'split'|'inset')`) and `MA.panel` (entrance, clipped content, tone, focus lines, speed lines), the ink effects (`MA.tone`, `MA.focus`, `MA.speed`, `MA.burst`, `MA.gloom`, `MA.sweat`, `MA.sparkle`, `MA.shock`), the cast (`MA.face`, `MA.hand`), props (`MA.clock`, `MA.phone`, `MA.city`, `MA.wave`), lettering (`MA.sfx`, `MA.bubble`). Background: `MA.bg.page(K, t)` in `back()`. Captions: `MA.captions(K, t)` in `top()`, so `reel.json` has `"captions": false`. Full example in `kits/formatos/manga/ejemplo/`.

**Rules.**
- Each scene is ONE page with 1-3 panels. Panels enter on stressed words (`p: MA.pop(t, word - 0.12)`), from different sides. The reaction panel gets the focus lines.
- Keep one hero for the whole reel (same hair and outfit in every scene: pass the same `{hair, outfit}`), and change only the expression on the word that causes it (`expr: t >= T ? 'shock' : 'calm'`).
- One sound effect per beat, on its word: `MA.sfx(K, x, y, 'TEXT', {p: MA.draw(t, T, 0.25)})` plus `MA.burst` behind hits. Write sound effects in the viewer's language (PÁ!, TRRRIM!, DON!, BAM!), short, 2-7 letters.
- Balloons carry what the character thinks or says, 1-4 words; facts go in the narration box (captions) or on a drawn chart (`MA.wave`).
- Screentone, not grey fills: night, sleep and sad beats get a fading tone (`tone: 0.3-0.6, toneGrad`); hits get white with focus lines.
- Captions take screen y 205-440. Panels fill scene x 40-1040, y 280-1880.
- Stage reset = a page turn (`MA.flipAt(cut)` at load time, one per sentence is fine); the first scene opens without one.
- Key words: set them yourself with `MA.capEm` (and `false` for the rest when you want only your picks).
- Nothing borrowed: original characters only. No characters, logos, titles or recognisable art styles of real manga, anime, games or series; no real people.

---
Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226
