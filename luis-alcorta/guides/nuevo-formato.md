# Proposing another format

When no format in the catalogue fits, or the user wants something else, invent one. A format here means **a different kind of video**: another way of telling, another world, other motion. Papel recortado in other colours is a redraw, and doesn't count.

## The test for "truly different"

Compare against the catalogue (`reel formats`) and the channel's invented formats. It must differ in at least two of these:
- **What is on screen**: objects, characters, documents, a map, a chat, a board, a machine.
- **Dimension and material**: 2D, 3D, paper, light, ink, pixels, fabric.
- **How time moves**: a journey, a build-up, a countdown, a slow reveal, a dialogue.
- **Who tells it**: a narrator, characters, documents, a game's rules.

If you're changing only palette, font or texture, say so and keep looking.

## Flow

1. Ask only what's missing: what they want to tell, and any reference they have. **They can drive this.** They may describe a look in words, draw it, or hand you references: an image, a screenshot, a mood board, their brand's colours and fonts, a video file. Read images directly. For a video, pull frames (`ffmpeg -i ref.mp4 -vf fps=1,scale=360:-1,tile=6x4 ref-sheet.jpg`) and read the sheet. If all you get is a link you can't open, ask for a screenshot.
   Say what you take from each reference: material, palette, pace, composition, how it tells. Take the ideas and build your own. Never reproduce its characters, logos, footage or an account's signature identity.
2. Propose **two or three** different concepts in a sentence each, with what it's good for and its risk. If they already know what they want, skip the alternatives and build theirs.
3. They pick. Scaffold a blank project:
   `node tools/reel.mjs new <dir> --engine canvas2d|stage3d --name <slug>`
   Write one line of their topic in `script.txt`, then `python3 tools/tts.py <dir> --estimate` (free).
4. Draw **one still** of their topic in that format as a scene. Render it with `reel stills <dir> <t> --scale 1`, look at the image yourself, fix what's wrong, and show it. Say plainly it's a sketch, with no animation tested yet.
5. Only if they accept, save it (needs a channel: `python3 tools/bible.py new <channel> --lang <xx>`, `guides/biblia.md`):
   `python3 tools/bible.py invent <channel> "<name>" --engine <engine> --why "<when to use it>" --sketch <dir>/stills/t<...>.jpg`
   and set `theme`, `captions` and, if useful, your own `targets` in that project's `reel.json`.
6. Make a short test before promising a whole series.
7. If they'll use it again, make it theirs: move what's reusable from the project (materials, characters, captions, helpers, with nothing of this topic) into its own folder under `~/.config/luis-alcorta/mis-formatos/<name>/`, with a `LEEME.md` that says its rules, what's in it and how to start. Next time, copy it into a new project's `scenes/`. Keep it outside the skill's folder, so an update doesn't erase it.

The bare `canvas2d` engine assumes a cream-paper look. For another world: paint the whole frame yourself, with your own camera, and draw your own captions with `"captions": false` in `reel.json`. Check a still at full size: a broken number (NaN) in your own drawing code can flatten a shape with no error.

## Rules

- Identity of its own: no third-party characters, logos, game assets, or the signature look of a known channel.
- Say what isn't known: an invented format has no evidence and no kit. It's built from the bare engine, so it takes more of their plan's usage.
- A new style changes the look, never their script. Use their words as given.

---
Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226
