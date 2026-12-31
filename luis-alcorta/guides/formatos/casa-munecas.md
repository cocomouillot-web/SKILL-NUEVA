# Format: Casa de bonecas (dollhouse cross-section)

targets: mode=guidance motion=8.0 big=1.5 flat_level=1.0 flat_max=0.2 lines_s=8 helpers_s=0.3

These numbers are a starting guess from one test reel (motion 9.0, big 1.7/s, flat 2 %). The tools report them and never fail on them.

**When to use.** Anything that happens around a home or a routine: room-by-room tips (energy, cleaning, safety, organisation), a family's day, habits, "where does X hide in your house". One room per idea.

**Look.** A wooden dollhouse opened at the front: three floors of two rooms plus an attic under a shingled roof, each room with its own wallpaper, floor, depth walls, a ceiling lamp that lights up and small furniture; wooden peg dolls with painted faces hop from spot to spot as if a hand moved them; the camera travels from room to room (with a gentle handheld drift) and pulls back to the whole house for the payoff. Pin badges, little meters and bolts mark the facts. The voice runs on a hand-stitched fabric label at the top, the key word in red thread.

**Engine and kit.** canvas2d + `kits/formatos/casa-munecas/cm_kit.js` (`window.CM`). Read the header of `scenes/cm_kit.js` in the project: house and room ids, `CM.room`, `CM.view`, `CM.cam`/`CM.tour`, dolls and `CM.hop`, furniture (`CM.f.*`), marks. One scene can carry the whole reel: `back()` = `CM.cam(K, t, KEYS, () => CM.house(K, t, { rooms }))`; captions come from `CM.captions(K, t)` in `top()`, so `reel.json` has `"captions": false`.

**Rules.**
- One room per sentence or idea; move the camera 0.3 s before the sentence that belongs to the next room (`CM.tour`). Start on the whole house (a slow eased push) and come back to it for the payoff.
- Every room the camera visits gets: its furniture, at least one doll that moves (a hop on a stressed word, `CM.hop`), and one change per stressed word (a fridge opens, a shower turns on, a TV goes to standby, a badge pins on, a meter climbs). Rooms the camera does not visit still get a lamp and a few pieces so the whole house looks lived-in.
- Light tells the story: lamps can switch on word by word (`lit: t => ...`), unlit rooms sit in shade, `CM.lightsOut` dims the whole frame for night.
- Draw this script's own props in the same style (warm brown ink 3-4 px, soft flat colours, one highlight), like `ejemplo/scenes/props.js`. No brands or logos on appliances or screens.
- Dolls are generic wooden pegs (`CM.doll`): never a real person, a known toy line or a character.
- In room views the room fills the screen between y ≈ 520 and 1360; the plinth and floor under it may run into the Instagram UI.

**Example.** `kits/formatos/casa-munecas/ejemplo/` is a finished 20 s test reel (timeline.js, script.txt, props.js, casa.js: one scene, one camera tour through kitchen, bathroom, living room and bedroom). Read it before writing a new reel; copy its patterns, not its story.

---
Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226
