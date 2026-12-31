# Format: Caderno rabiscado (doodle notebook)

targets: mode=guidance motion=1.5 big=0.1 flat_level=0.6 flat_max=0.35 lines_s=5 helpers_s=0.2

Guidance only: these numbers come from one test reel, not from a measured set. Pen lines are thin, so `reel motion` reads low even while doodles are drawing; judge by the frames.

**When to use.** Tips, lists, study, everyday life, humor. It reads like someone's notebook: a numbered list, sticky notes, a little character acting out the joke.

**Look.** A lined school page (blue rules, red double margin, punched holes, faint pencil doodles in the margin). Blue-pen drawings draw themselves with the pen visible at the tip; a highlighter swipes across key words; sticky notes slap on and are held with washi tape; a round hand-drawn buddy with red sneakers acts it out. Captions are handwritten in blue pen on the rules at the top of the page, word by word, the key word swiped with highlighter.

**Engine and kit.** canvas2d + `kits/formatos/caderno/caderno_kit.js` (`window.CD`). Read the header of `scenes/caderno_kit.js` in the project: it lists every primitive, the paper things, the buddy and the doodles. Background: `CD.bg.page(K, t)` in each scene's `back()` (`CD.page = { ruling: 'grid' }` at load time for squared paper, `'dots'` for a dotted page, `spiral: true` for a spiral notebook). Captions: `CD.captions(K, t)` in each scene's `top()`, so `reel.json` has `"captions": false`. The handwriting is a stroke font drawn in code (Latin letters with Portuguese and Spanish accents, digits, common symbols); other characters fall back to Nunito.

**Rules.**
- Every stroke starts on its word: `p: CD.draw(t, wordAt('x', S0), dur)`. Pen drawings and text are drawn on, never popped in; sticky notes are slapped on (`CD.slap`), tape and highlighter swipe on.
- Blue pen for drawings and writing, black for big titles, red only for corrections, ticks, circles and numbers. One highlighter colour per beat on the one thing that matters.
- To sit text on the printed lines in `draw()`, use `CD.sceneRuleY(k)` and `CD.sceneRule()` (scene space) or `CD.ruleY(k)` in `top()` (screen space). Lists use two rules per item.
- Keep it alive: the buddy breathes, blinks, waves (`wave`), jumps (`jump`), reacts (`mouth`, `brow`, `mark`, `sweat`); clock hands sweep, coffee steams, arrows loop (`o.t`, `o.rot`).
- Stage reset = the page turn: `CD.flipAt(cut)` at load time turns the page in the 0.45 s before the cut. 1-3 per reel, at a new section; nothing important may land in that last 0.45 s.
- Key content sits in scene y 560-1650 and right of the margin (scene x ≥ 190). Captions take screen y 230-440. Text that must be read is ≥ 60 px.
- The buddy and the doodles are a starting cast. Each reel invents its own page: the list, the gag, the props drawn for its topic with the primitives (`stroke`, `arrow`, `circle`, `poly`, `hatch`, `say`, `todo`, `sticky`).
- Flat paper look: no glow, no gradients beyond the paper itself, no 3D. Nothing branded: no logos, real people or characters from shows.

---
Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226
