# Format: Vitral medieval (medieval stained glass)

targets: mode=guidance motion=1.5 big=0.1 flat_level=0.6 flat_max=0.4 lines_s=5 helpers_s=0.3

Guidance only: these numbers come from one test reel (see NOTAS of the test: motion and flat measured on it).

**When to use.** History, legends and myths, religions and symbols, where things come from, tales with a moral. Solemn and luminous; it reads as "an old story" at a glance.

**Look.** A round-arched window in a dark stone wall, filled with a lattice of diamond quarries. The story is told in jewel-coloured glass (ruby, cobalt, emerald, amber, violet, gold) held by thick black lead came; faces, folds and lettering are painted on the glass in brown grisaille lines. Panes stay dim until the light reaches them, then glow; soft sunbeams with floating dust cross the window. A border of small coloured squares runs round the arch. The spoken line sits on a pale glass banner in the top of the arch, Playfair Display 800 painted in brown; the key word in ruby with a warm glow. All figures and motifs are original; no existing window is copied.

**Engine and kit.** canvas2d + `kits/formatos/vidriera/glass_kit.js` (`window.VI`). Read the header of `scenes/glass_kit.js`: the pane (`VI.pane` with `lit`, `glow`, `paint`), grisaille (`VI.paint`), the motifs (figure, sun, moon, star, rose, medallion, tree, tower, hills, water, boat, bird, flame, book, crack, label), light (`VI.sweepAt`, `VI.rays`) and the lead-lattice transition (`VI.leadAt`). Background: `VI.bg.window(K, t, {tint, lit})` in `back()` (tints: blue, green, amber, violet, night). Captions: `VI.captions(K, t)` in `top()` (it also draws the stone frame and border), so `reel.json` has `"captions": false`. Full example in `kits/formatos/vidriera/ejemplo/`.

**Rules.**
- Each scene is ONE window: a composed scene of 4-7 glass motifs, or one big rose window/medallion with smaller medallions around it. Build it on stressed words: a pane lights up (`lit: VI.lit(t, tWord)`), a medallion pops in (`VI.pop`), a figure raises its arm, a sweep of sun crosses (`VI.sweepAt`).
- Light is the motion of this format: dim → lit is the main event. Start a scene dim (lit 0.15-0.4) and light its parts word by word; a `glow` flash (decaying) marks the newest pane. Keep `VI.rays` on for life; motifs breathe on their own (`o.t`: flames flicker, water rolls, flags wave, the sun turns).
- Ruby and gold are the focus colours; cobalt and the quarry tint carry the window. One glowing focus per beat.
- Everything is glass: shapes are polygons with lead outlines, details are painted lines inside the pane (`paint`). No gradients outside the glass, no photos, no 3D.
- Numbers, names and dates go on glass scrolls (`VI.label`), never as loose text.
- Stage reset = the lead lattice (`VI.leadAt(cut)` at load time, 1-2 per reel); other cuts are hard cuts. A sweep lights only the scene it is in.
- Key content in scene y 560-1700; the caption banner takes screen y 262-470. Keep tall motifs below scene y 620.
- Key words: set them yourself with `VI.capEm` (and `false` for the rest when you want only your picks).
- Nothing branded: no logos, no real people, no copies of existing windows or artworks, no characters from shows.

---
Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226
