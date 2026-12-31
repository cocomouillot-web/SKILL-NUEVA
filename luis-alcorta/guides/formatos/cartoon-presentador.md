# Format: Apresentador animado (cartoon host)

targets: mode=guidance motion=6.5 big=1.5 flat_level=1.0 flat_max=0.2 lines_s=8 helpers_s=0.3

These numbers are a starting guess from one test reel (motion 7.3, big 1.8/s, flat 0 %). The tools report them and never fail on them.

**When to use.** "3 mistakes / 3 myths / 3 tricks", tips, lists and friendly explanations where a character talking to camera makes it personal.

**Look.** A flat 2D cartoon show: a bright studio set (striped wall, soft spotlight, wooden floor, hanging lamps), an original full-body host who talks with lip sync, gestures every phrase and points at signs. Signs drop from the ceiling on ropes and swing, spring up on a post, slide in on an easel or flip in like a board; each carries a numbered badge. Big red X and green check stamps, confetti on the payoff. The voice appears in a white speech bubble at the top whose tail points at the host's mouth.

**Engine and kit.** canvas2d + `kits/formatos/cartoon-presentador/cp_kit.js` (`window.CP`). Read the header of `scenes/cp_kit.js` in the project: it lists the set, the host (looks, poses, expressions), signs, stamps, marks, camera and wipe. Draw everything in `back()` (screen space); captions come from `CP.captions(K, t)` in each scene's `top()`, so `reel.json` has `"captions": false`.

**Rules.**
- One scene per item (2-4 s): the host on one side (x 250-330 or 780-820, feet at y 1790), the item's sign on the other side (x 700-770, y 840-900). Alternate the sides between items, and the wall colour too (`CP.set({ wall })`).
- Drive the host with `CP.hostAt(K, t, { keys })`: a key on every phrase, ON its word: `count` with n = the item number when the item starts, `point`/`present` at the sign while it is explained, `wow` (hop) on the surprise word, `facepalm` / `shrug` on the mistake, `thumb` on the fix. Lip sync and blinks are automatic.
- Each sign's content is a prop drawn for THIS script (a phone whose battery drains, a sun that grows with a slider...): ink outline 6-8 px (`CP.pal.ink`), flat colour, one darker shade, and it must change on the stressed words. Never ship a sign with only a word on it.
- Stamp the verdict on the word that closes the item (`CP.stampX` for a mistake or myth, `CP.stampOK` for a trick or fact) and add a `kick` there. One `CP.wipe` per reel, into the payoff scene; call it at the end of both scenes' `back()`.
- The host is original and generic (`CP.looks`: leo, bia, max, or your own look object). Never draw an existing cartoon, mascot or a real person's likeness.
- Key content above y 1400 and inside x 60..1020; the host's legs and the floor may run under the Instagram UI.

**Example.** `kits/formatos/cartoon-presentador/ejemplo/` is a finished 18 s test reel (timeline.js, script.txt, props.js with its own props, show.js with five scenes). Read it before writing the first scene of a new reel; copy its patterns, not its story.

---
Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226
