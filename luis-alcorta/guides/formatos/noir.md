# Format: Cinema noir (1940s crime film in black and white)

targets: mode=guidance motion=4.5 big=0.6 flat_level=1.0 flat_max=0.2 lines_s=6 helpers_s=0.2

These numbers are a starting guess from one test reel. The tools report them and never fail on them.

**When to use.** True crime, unsolved and solved cases, mysteries, dark legends, any story told as an investigation ("nobody saw anything, but...").

**Look.** A 1940s crime film in hard black and white: light thrown through venetian blinds, rain in two depths with splashes, a wet street that mirrors a lone lamp, fog and steam, a detective in fedora and trench coat lit from the side (rim light), evidence prints on a desk under a lamp, a torch searching a door, silent-film title cards with ornamented borders, and a film gate that flickers, scratches and breathes grain. No colour at all: `NOIR.film` desaturates the frame. The voice runs as white serif subtitles with a hard shadow; the key word is inverted (black on a white bar) like a flash.

**Engine and kit.** canvas2d + `kits/formatos/noir/noir_kit.js` (`window.NOIR`). Read the header of `scenes/noir_kit.js` in the project: it lists every primitive (wall with blinds, street, office, rain, fog, smoke, lightning, cast, lamp, door, window, desk, phone, cup, fingerprint, evidence photo, torch, car, titles, title card, typed line, film gate, iris and blinds wipes, captions). Draw everything in `back()` (screen space) and end every `back()` with `NOIR.film(K, t)`; captions come from `NOIR.captions(K, t)` in each scene's `top()`, so `reel.json` has `"captions": false`.

**Rules.**
- One shot per sentence (3-5 s). The stage builds on the stressed words: a lightning flash, a window going dark, a torch finding a clue, a print drawing itself, a photo sliding in, a title slamming; earlier pieces stay. Something always moves: rain, fog, steam, the blinds swaying, the gate weave (`NOIR.weave`).
- Motion is slow and heavy (camera pushes, a figure walking, light sweeping); the big moments are flashes, slams and the iris. Cut with `NOIR.blindsWipe` or `NOIR.iris` (call it at the end of `back()`, before `NOIR.film`, in BOTH scenes around the cut).
- The detective and the dame are generic silhouettes. Never draw a known film character, actor or studio card. No guns, no blood, no bodies: the crime is told through clues, shadows and light.
- Titles and cards are the reel's own words in its language, short. Key content inside x 60..1020 and above y 1400.

**Example.** `kits/formatos/noir/ejemplo/` is a finished 17 s test reel about the first case solved by a fingerprint (timeline.js, script.txt and `scenes/planos.js`: four shots with a blinds wipe and an iris). Read it before writing the first shot of a new reel; copy its patterns, not its story.

---
Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226
