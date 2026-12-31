# Format: Fieltro (felt)

targets: mode=guidance motion=3.4 big=0.5 flat_level=1.5 flat_max=0.4 lines_s=5 helpers_s=0.2

These numbers come from one test reel (the body's defence team, 17 s). The tools report the numbers and never fail on them: judge the frames.

**When to use.** Explainers for the whole family, health and the human body, habits, gentle humour, curious facts with cute characters. Good when the story has a small cast (a hero, a villain, helpers). Not for serious or sad topics, dense numbers or technical screens.

**Look.** A felt board fills the frame (wool texture, a stitched border). Every piece is cut felt: soft fibres on the edges, a little thickness, a soft shadow, and visible stitches in embroidery floss (running or blanket stitch). Buttons with crossed thread, button eyes, felt cheeks, stitched smiles and brows. Plush characters bounce and squash; pieces are pressed onto the board. Captions are felt letters pressed word by word onto a stitched felt strip that grows with the words; the key word is red felt. Scene changes are a felt disc with a blanket-stitched edge that grows over the frame and shrinks away.

**Engine and kit.** canvas2d + `kits/formatos/fieltro/felt_kit.js` (`window.FT`). Read the header of `scenes/felt_kit.js` in the project: board, the felt piece, buttons and stitches, the plush critters (`blob`, `bear`, `cat`, `bunny`, `owl`, `germ`) and the felt doll, scenery and props, felt letters, the disc transition and the captions. Draw on K. Captions come from `FT.captions(K, t)` in each scene's `top()`, so `reel.json` has `"captions": false`; the engine's phrases still drive them, so `PHRASES` in timeline.js sets the emphasis (one or two red words per phrase, phrases of 2-5 words read best).

**How a scene is built.**
- `back`: `FT.board(K, t, { col })`. Change the board colour at each cut so sections read apart.
- `draw`: far to near. Wrap each piece in `FT.at(K, x, y, FT.stick(t - wordAt(...)), () => ...)` so it is pressed onto the board ON its word. Characters bounce on their own (`t`); give them a `mood` per beat (`happy`, `angry`, `scared`, `wow`, `sleep`) and `arms` (`down`, `up`, `flex`, `wave`).
- Every stressed word adds or changes one thing: a piece is pressed on, a character changes mood or pose, a group runs in, a villain shrinks and bursts into felt bits, a glass fills. Earlier pieces stay and keep a small life (bounce, drift, a beating heart).
- Invent the reel's own props with `FT.felt` (any outline becomes cut felt) plus `FT.button` and `FT.stitch`: blood cells, a shield, an SOS tag. Keep everything flat felt with stitches, no gradients.
- `top`: `FT.captions(K, t)`, then `FT.disc(K, t, cut, { col, from })` in the top() of BOTH scenes around a cut.

**Rules.**
- Felt logic: pieces are pressed, bounce, wobble, peel off and fall. No glow, no gloss, no outlines except stitches.
- One hero character per beat (360-500 px), 2-5 supporting pieces; characters face the camera.
- Three or four felt colours per scene plus the red accent; floss in cream or a light tint of the piece.
- Generic characters only: no mascots, toys, logos or characters from any brand or work, no real people.
- Key content between scene y 480 and 1450, inside x 90..990. Captions sit at screen y 200-430.
- Cut every 3-5 s with the disc or a hard cut on a new sentence.

---
Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226
