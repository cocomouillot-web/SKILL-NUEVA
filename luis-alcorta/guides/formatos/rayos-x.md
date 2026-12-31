# Format: Raio X (X-ray cutaway)

targets: mode=guidance motion=2.5 big=0.4 flat_level=1.0 flat_max=0.6 lines_s=9 helpers_s=0.8

These numbers come from one test reel (an electric toothbrush, 21 s). The tools report them and never fail on them: judge the frames.

**When to use.** What is inside an everyday object and how it works: gadgets, appliances, tools, toys, batteries, a lock, a speaker, a lamp. The hook is always the same promise: "you've used this a thousand times, now see inside". Not for the human body (that needs care and real anatomy) and not for abstract ideas.

**Look.** A dark blue-black light box with a film frame, exam readouts (kV, mA, time), an orientation box and a faint scan raster. The object is drawn twice from the same measurements: SOLID (a clean flat illustration, light plastic and one colour stripe) and X-RAY (glowing cyan, denser parts brighter, edges enhanced, overlaps add up). A scanner decides where you see which: a band that sweeps down, a circle lens, a wipe, or the full frame. One accent, warm amber, marks the part that matters right now. Labels are a ring on the part, a thin leader and a dark pill with white text. Captions: white Inter ExtraBold on a dark strip, the key word glowing cyan inside a scan bracket.

**Engine and kit.** canvas2d + `kits/formatos/rayos-x/xray_kit.js` (`window.XR`). Read the header of `scenes/xray_kit.js` in the project. Captions come from `XR.captions(K, t)` in each scene's `top()` (`reel.json` has `"captions": false`); `PHRASES` in timeline.js sets the emphasis and digit swaps.

**How a scene is built.**
- Put the object in a `scenes/<object>.js` helper with two functions from the SAME numbers: `solid(K, st)` (fills, gradients, a soft rim glow) and `xray(X, t, st)` (only `XR.*` primitives: `XR.part` for any outline, `XR.rr`, `XR.disc`, `XR.cell`, `XR.board`, `XR.coil`, `XR.helix`, `XR.wire`, `XR.screw`, `XR.gearX`, `XR.flow`). `st` carries the state: rotation angles, which part is in focus (`acc` 0..1), shake. The test reel's `escova.js` is the pattern.
- `back`: `XR.bg(K, t, { title, code, on: 0 })` (first scene powers the box on).
- `draw`: `XR.scan(K, t, lens, solid, xray)`. Lenses: `XR.band(t, t0, dur, y0, y1, h)` (sweep), `{ type: 'circle', x, y, r }` (grow `r` with a spring), `XR.full(t, t0, dur)` (wipe to full X-ray), `{ type: 'none' }`.
- Each stressed word adds or changes one thing: the scanner reaches a part, a part turns amber and gets its numbered `XR.label`, a `XR.tag` adds a fact (size, material), a mechanism moves (`phaseAt` for a motor that spins up), particles flow along a wire (`XR.flow`), field arcs pulse (`XR.waves`), a `XR.reticle` closes on the focus, the object hums (`XR.vibe`). Camera: lean to the focused part (`springTo` on the camera y), zoom into a mechanism and back out.
- `top`: `XR.captions(K, t)`, and `XR.flash(K, t, cut)` in BOTH the outgoing and the incoming scene (exposure flash that peaks on the cut). Big numbers (an RPM counter) go in `top()` on a dark plate so they stay readable over the X-ray.

**Rules.**
- Cyan is the X-ray, amber is the focus. One amber part at a time; the rest stays cyan.
- Density tells the story: plastic 0.12-0.25, boards 0.5-0.6, metal 0.8-1.0. Never everything bright.
- Draw the real object simplified and generic: no brand shapes, logos or product names. Labels one or two words in the reel's language, at least 26 px.
- Key content between scene y 450 and 1500, inside x 120..960 (labels need the sides). Captions sit at screen y 230-380.
- A cut every 4-6 s with the flash. Use the camera (scene `cam` z 1.1-1.2) so the object fills the frame; zoom 2-2.5 for a mechanism.
- The X-ray layer is blurred twice per frame: keep one `XR.scan` per frame.

---
Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226
