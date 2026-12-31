# Format: Aquarela (watercolour)

targets: mode=guidance motion=1.8 big=0.3 flat_level=1.0 flat_max=0.8 lines_s=6 helpers_s=0.2

These numbers come from one test reel (a breathing reflection, 18 s). The format is calm on purpose: soft washes change few pixels, so `reel motion` reports long "flat" stretches even while paint blooms on every word. The tools report the numbers and never fail on them: judge the frames.

**When to use.** Emotional stories, nature, travel, wellbeing, reflections, gentle life advice. Not for numbers-heavy or technical scripts.

**Look.** Warm cold-press paper with visible tooth. Transparent colour washes bloom in from a point, pool darker at their edges, granulate and dry a little lighter. Ink lines in indigo-sepia, with a living tapered width, sit slightly off-register over the paint. Gentle round characters with calm closed eyes and rosy cheeks, soft landscapes (sky, hills, mountains, sea, trees, flowers, birds, wind). Scene changes are paint splashes that flood the page and recede. Captions are hand-lettered brush text (Instrument Serif italic, thickened and bled like ink); the key word is painted in the accent over a yellow brush swash.

**Engine and kit.** canvas2d + `kits/formatos/aquarela/watercolor_kit.js` (`window.AQ`). Read the header of `scenes/watercolor_kit.js` in the project: paper, washes, painting any shape, ink, scenery, people and props, the splash and the captions. Draw on K. Captions come from `AQ.captions(K, t)` in each scene's `top()` (it also lays the paper tooth over the frame), so `reel.json` has `"captions": false`; the engine's phrases still drive them, so `PHRASES` in timeline.js sets the emphasis (one painted word per phrase).

**How a scene is built.**
- `back`: `AQ.bg(K, t, { sky: { age, top, mid, warm, horizon } })` or plain paper plus one big `AQ.wash` as a mood field.
- `draw`: far to near, each with its own `age` so the painting builds itself: sky → sun/clouds → mountains → hills/sea → tree → person → grass and flowers in front. Washes (`AQ.wash`) for soft round things, `AQ.paint` for any shape you draw, `AQ.ink` on top for the lines.
- Every stressed word blooms or changes one thing: a wash opens, a bird flies in, the wind starts, the person opens her arms, a heart blooms. Earlier things stay and keep a slow life (sway, drift, breathing, steam, waves).
- The person (`AQ.person`) is a reserve of bare paper with paint on top, so she reads over any background. Pose, arms, eyes, breath, wind and colours are parameters; give the channel's recurring character fixed colours.
- `top`: `AQ.captions(K, t)`, then `AQ.splash(K, t, cut, { col })` in the top() of BOTH scenes around a cut (covers by the cut, recedes after it). Use a colour from the incoming scene.

**Rules.**
- Soft and slow: things bloom, drift, sway and breathe. No slams, no camera kicks bigger than a nudge, no bouncing type.
- Keep paper showing. A frame painted edge to edge loses the look; leave light areas around the figure and the captions.
- Two or three colour families per scene plus the warm accent for the one painted word or the focus.
- Characters are generic and gentle; no real people, no brand logos on props.
- Key content between scene y 480 and 1450, inside x 90..990. Captions sit at screen y 230-400 over sky or bare paper, never over dark paint.
- Cut every 3-6 s with a splash or a soft hard cut on a new sentence.

---
Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226
