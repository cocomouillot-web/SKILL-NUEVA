# Optional presenter (canvas2d formats)

Off by default. Only when the user asks for one, or the channel bible has one: a cartoon bust in the bottom-right corner that points at what is being talked about. It's drawn in code, so anyone can have their own, with no image generation.

## Make it from a photo
1. Ask the user for a clear photo of their face and shoulders (or a description: "short curly dark hair, glasses, beard..."). If they'd rather not appear, offer a neutral look or none.
2. Look at the photo and fill the presenter look (all fields in `guides/engines/canvas2d.md` → Presenter): skin tone, hair style + colour, facial hair, glasses, headwear, top type + colour, accessories. Pick the closest options; it's a friendly caricature, not a likeness.
3. Render the presenter sheet and compare with the photo:
   `node "$SKILL_DIR/tools/reel.mjs" stills <project> 0 --only presenter` (or the presenter preview page described in the canvas2d guide). Adjust until it reads as "them" at a glance (hair shape and colour, glasses and beard matter most).
4. Save it: write the look into `<config>/config.json` under `"presenter"`, and pass `--presenter` to `reel new` (or set it in the project's reel.json `presenter`). Tell the user it's saved and can be changed anytime ("make my presenter's hair longer").

## Look options (reel.json "presenter")
- **Hair** (`hair`):
  - short straight: `swept` (deep side part, fringe swept across), `crop` (short textured crop, high choppy fringe), `fringe` (blunt bangs to the brows), `curtain` (middle part framing the forehead, ends above the jaw), `messy` (tousled spiky volume)
  - short wavy / curly: `wavy` (tousled medium waves with a stray lock), `curly` (short curls / afro-textured, bumpy round silhouette)
  - very short: `buzz` (close shadow on the skull), `bald`
  - long, past the jaw onto the shoulders: `long` (straight, middle part), `wavylong` (soft waves down both sides), `longcurly` (big voluminous curls all round, spiral texture)
  - tied back: `ponytail` (tail behind one side, accent hair tie), `bun` (top bun)
- **Hair colour** (`hairColor`): `black` `darkbrown` `brown` `chestnut` `auburn` `red` `blonde` `platinum` `grey` `white` or `#hex`.
- **Glasses**: `glasses: true`, `glassesStyle` `round` | `square`, `glassesColor` `#hex`, `glassesW` frame thickness (default 7; 4-5 = thin wire frames, 9-10 = chunky).
- **Lashes**: `lashes: true` adds small lashes on the outer corner of each upper lid (reads more feminine at reel size).
- Also: `skin`, `beard`/`beardColor`, `beanie`, `top`/`topColor`/`innerColor`, `accessories`, `face` (`adult` | `young`), `slim` (full table in `guides/engines/canvas2d.md` → Presenter).
- Page 3 of the presenter sheet shows every hairstyle in the configured colours: pick by looking, not by name.

## Acting rules (what makes it feel alive)
- Pointing is the default state: the hand points at the current hero object and re-aims when the focus moves.
- A gesture or expression change on every phrase: wave on the hook, shock on a big number, thinking pose on a question, thumbs-up/nod on the answer, nod at the end.
- Head and eyes look at the content, not at the camera, except on the hook.
- One fixed corner spot for the whole reel. Content stays full size; never shrink scenes to make room.

## Privacy
Keep the photo only in the project folder (or don't save it at all). Never upload it anywhere.

---
Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226
