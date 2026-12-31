# Format: Jornal antigo (old newspaper)

targets: mode=guidance motion=6.0 big=1.2 flat_level=1.0 flat_max=0.3 lines_s=6 helpers_s=0.3

These numbers are a starting guess from one test reel. The tools report them and never fail on them. A calm ending on the last stamp is fine.

**When to use.** History, "true story" facts, events and curiosities from the past: anything that would once have been front-page news.

**Look.** A yellowed broadsheet in one warm black ink: masthead between double rules, giant serif headlines that stamp in line by line, columns of print, engraved illustrations with hatching, real halftone photos with grain, and ONE red for rubber stamps, marker loops and the key word. The front page spins in, pages turn, a clipping is cut out with scissors and lifted onto the desk. The voice runs on a pasted paper slip low on the page.

**Engine and kit.** canvas2d + `kits/formatos/jornal/jornal_kit.js` (`window.JN`). Read the header of `scenes/jornal_kit.js` in the project: it lists every primitive (paper, masthead, headline, columns, photo, hatch, engravings, stamps, circles, clipping, camera, spin, page turn). Draw everything in `back()` (screen space); captions come from `JN.captions(K, t)` in each scene's `top()`, so `reel.json` has `"captions": false`.

**Rules.**
- The masthead is fictional (`JN.txt('title')`, "Diário das Horas" / "Diario de las Horas" / "The Daily Hours"). Never the name, logo or layout of a real newspaper. Dates and places in headlines must match the facts of the script.
- Headlines are short and in the reel's language, 2-3 lines, each line stamping on its word. Columns are pseudo text (they look printed and say nothing): never fake quotes or fake facts in readable text.
- Red is for one idea at a time: the stamp, the loop or the arrow on what the voice says now.
- Photos are drawn grey scenes screened by `JN.photo`: no real photographs of real people. Engravings are drawn with `JN.hatch` / `JN.tone` and the `JN.ill.*` pieces; each reel adds its own (a telegraph office, a ship, a square).
- The camera reads the page like a documentary (`JN.cam`): it glides to the part being told and pushes in slowly. One spin at the start at most.
- Key content above y 1400 and inside x 60..1020 (the caption slip sits at y ≈ 1400-1590).

**Example.** `kits/formatos/jornal/ejemplo/` is a finished 19 s test reel (timeline.js, script.txt and its two scene files: its own engravings and photo, three pages). Read it before writing the first page of a new reel; copy its patterns, not its story.

---
Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226
