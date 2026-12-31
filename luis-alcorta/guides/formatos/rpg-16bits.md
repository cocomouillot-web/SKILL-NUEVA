# Format: RPG de 16 bits (16-bit pixel role-playing game)

targets: mode=guidance motion=3.0 big=0.5 flat_level=1.0 flat_max=0.5 lines_s=7 helpers_s=0.3

These numbers are a starting guess from one test reel (the example in the kit). The tools report them and never fail on them. Pixel worlds move in small steps and windows hold still while you read them, so `flat` reads high even when every beat lands: judge the beats by eye. Code in this kit is written in long lines, so `lines_s` reads low next to paper.

**When to use.** Habits, health, personal progress, how the body or a routine works, anything told as a quest with stats: energy as HP, learning as items, a bad habit as a monster, rest as a save point. It is playful and clear. For hard news or grief pick a quieter format.

**Look.** An original top-down pixel RPG drawn at 270 × 480 and scaled ×4 with no smoothing: a tile-map village with lamps, houses and a save crystal, a walking hero, villagers, chests; a front-view battle with monsters and damage numbers; blue stepped-gradient windows with a white bevel, a pointing-hand cursor, HP/MP/EXP bars, banners, save slots. Captions are the dialogue window at the top: the text types itself as it is spoken, a ▼ blinks when the line is done, one key word in yellow. Everything is pixel text (VT323).

**Engine and kit.** canvas2d + `kits/formatos/rpg-16bits/rpg_kit.js` (`window.RP`). Read the header of `scenes/rpg_kit.js` in the project: it lists the map tiles, sprites, monsters, props, items, windows, bars, effects and transitions. Each scene draws from `back()` with `RP.stage(K, t, opts, (P, t) => { ...pixel world... }, (U, t) => { ...windows and text... })`; the stage scales the world, draws the windows over it, the dialogue captions and the transitions, so `reel.json` has `"captions": false`. A finished example (four scenes, pt-BR, "sleep is your brain's save point") is in `kits/formatos/rpg-16bits/ejemplo/` with its `script.txt`: copy its `timeline.js` and `scenes/historia.js` into a project after `reel new` to see the whole pattern run.

**Rules.**
- The game tells the story: a stat changes on its word (a bar fills or drops, a level counts, a damage number bounces), a window opens on its word (`open: RP.prog(t, t0, 0.25)`), an item appears in a menu with a sparkle. Never just text on a map.
- Cuts are game transitions: `RP.trans(t, cuts, 'mosaic')` (pixelate out and in), `'fade'` (dithered black) or a power-off (`off`) for a dramatic stop. Moving to a battle is a mosaic.
- Life between beats: the camera scrolls with the walking hero, water and the crystal animate, monsters bob, bats circle, the hand cursor bobs. Give each scene at least one.
- One window speaks at a time besides the dialogue. Menus three to four items, 16 characters at most per line; text size 48-96 px (multiples of 16 read crisp).
- Key content between y 470 and 1480 and inside x 60..1020. The dialogue window takes the top (y 140-360); keep heroes and windows below it.
- Original world only: no characters, monsters, music, menus or names from real games. The generic look of the genre (blue windows, HP bars) is fine; a real game's hero, logo or map is not.
- Numbers show with the reel's separators: `RP.fmt(1250)` gives "1.250". Health claims stay general and true; no medical advice.
- Each reel invents its own quest (the example uses an inn, a "CANSAÇO" monster and a save slot): the kit's map tiles and monsters are a starting set, not the reel.

---
Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226
