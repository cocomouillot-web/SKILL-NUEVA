# Format: Cartas coleccionables (collectible cards)

targets: mode=guidance motion=8.0 big=1.5 flat_level=1.5 flat_max=0.3 lines_s=7 helpers_s=0.3

These numbers are a starting guess from one test reel (the example in the kit). The tools report them and never fail on them. Rays, sparkles and the idle card sway never stop, so `motion` reads a little high in every reel of this format: judge the beats by eye. Code in this kit is written in long lines, so `lines_s` reads low next to paper.

**When to use.** Lists and rankings ("3 habits", "the 4 best"), tips, facts with a number, comparisons that climb from the ordinary to the best. It sells reward and anticipation: the best item comes last. For a story with no list in it pick another format.

**Look.** A booster pack shakes and tears open, cards fly out face down and flip in 3D to reveal themselves with a burst, light rays and a holographic shine. Each card has a rarity frame (common silver, rare blue, epic purple, legendary gold), a title plate with a number, a big art window, a type line with stars, one short line of text and a stat bar that counts up. Revealed cards file into an album row at the bottom. Purple, night blue and gold backdrops with soft bokeh. Captions are heavy condensed capitals with a thick dark edge that bounce in word by word; the key word of each phrase is gold.

**Engine and kit.** canvas2d + `kits/formatos/arcade-tarjetas/cards_kit.js` (`window.AC`). Read the header of `scenes/cards_kit.js` in the project: it lists the card, the pack, the effects, the rarity table and the captions. Each scene draws the whole frame from `back()` with `AC.stage(K, t, opts, (K, t) => { ... })`; the stage paints the backdrop and rays, runs your fn, then the captions and the flash, so `reel.json` has `"captions": false`. A finished example (five scenes, pt-BR, "three habits worth gold") is in `kits/formatos/arcade-tarjetas/ejemplo/` with its `script.txt`: copy its `timeline.js` and `scenes/historia.js` into a project after `reel new` to see the whole pattern run.

**Rules.**
- One idea, one card, and every card is revealed on its word: the card arrives face down, then `flip: AC.flipAt(t, t0)` turns it on the word that names it, with `AC.burst` and a sound. The stat counts up after the flip (`AC.count`), the shine sweeps once (`shine: AC.prog(...)`).
- Rarity climbs: the order of the list is the order of the rarities, and the last card is the loudest (build-up shake with `AC.shakeAt` before its word, flash, gold rays, `AC.banner`). Don't spend the legendary on the first card.
- Cuts are the next card: the previous one files into the album row (`AC.row` + `AC.fly`) while the next one enters. One big card on screen at a time; a fan of small cards only for the opening pack and the closing collection.
- Life between beats comes free (rays, bokeh, sparkles); give each card a little idle sway (`tilt: Math.sin(t * 1.4) * 0.5`) and let its art move with the story (the example slides the phone out of the legendary card on "longe").
- Card text is one short line (at most about 30 characters) and the title one or two words. The voice says the rest. Write rarity names and stat labels in the reel's language (`AC.R.lendaria.name = 'LEGENDARY'` for an English reel).
- Key content between y 480 and 1500, inside x 60..1020; the album row sits at y 1550-1780.
- Generic everything: invented frames, symbols and pack art. No real card game's names, layouts, energy symbols, characters or logos.
- Numbers show with the reel's separators: `AC.fmt(1250)` gives "1.250" (pass `{lang: 'en'}` for "1,250"). Health claims stay general and gentle: habits, not cures.
- Each reel invents its own card art (the example draws water, a sun and a phone with a moon): the kit's line icons are a starting set, not the reel.

---
Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226
