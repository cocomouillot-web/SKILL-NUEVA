# Format: Grabado japonés (woodblock print)

targets: mode=guidance motion=1.0 big=0.0 flat_level=0.6 flat_max=0.35 lines_s=4 helpers_s=0.2

Guidance only: these numbers come from one test reel (motion 3.8, flat 2 %).

**When to use.** Nature and natural phenomena (the sea, storms, mountains, seasons), travel, legends and history, curious facts about the world. Bold and graphic; it stands out in a feed.

**Look.** A Japanese-style woodblock print on washi: thick key-block outlines, flat colours printed a hair off register with the wood grain showing through, bokashi gradients for skies and seas (indigo, Prussian blue, a vermilion dawn), curling waves with foam claws, seigaiha wave patterns, snow-capped cones, kasumi cloud bands, windswept pines, thatched houses, boats with rowers, cranes, travellers in straw hats. A paper margin with a double border frames the print. The spoken line is set in a cream cartouche at the top in Playfair Display 800; the key word in vermilion and a small red seal is stamped on the cartouche corner. All motifs are original drawings in the style; no existing print is reproduced.

**Engine and kit.** canvas2d + `kits/formatos/ukiyo-e/woodblock_kit.js` (`window.UK`). Read the header of `scenes/woodblock_kit.js`: printing (`UK.print`, `UK.line`, `UK.bokashi`), the motifs (wave, sea, swell, mountain, sun, cloudBand, clouds, pine, house, boat, crane, traveler, rain), the background and the cloud-band transition. Background: `UK.bg.print(K, t, {skyCol, skyH})` in `back()`. Captions: `UK.captions(K, t)` in `top()` (it also draws the frame), so `reel.json` has `"captions": false`. Full example (the tsunami) in `kits/formatos/ukiyo-e/ejemplo/`.

**Rules.**
- Each scene is ONE print: a landscape composed of 4-7 motifs with a clear foreground, middle ground and sky. Change the print on stressed words: a motif grows (`p: UK.draw(...)`), pops (`UK.pop`) or moves; keep everything gently alive with `o.t` (waves roll, clouds drift, pines sway, boats bob).
- Indigo and blue carry the print; vermilion is the accent (the sun, a robe, an arrow, a cross, the key word). One vermilion focus per beat.
- Everything is outlined and flat. Gradients only as bokashi (sky bands, water deepening). No glow, no 3D, no photographic textures.
- Build your own diagrams in the same language when the topic needs them (a cross-section of the sea floor, a height mark): flat shapes with `UK.print`, thick lines with `UK.line`.
- Stage reset = the kasumi cloud bands: `UK.cloudsAt(cut)` at load time, 1-2 times per reel between sections; other cuts are hard cuts.
- Key content in scene y 520-1500; the cartouche takes screen y 210-420. Keep tall motifs (the big wave) below y 600 so they don't hide the cartouche.
- Key words: set them yourself with `UK.capEm` (and `false` for the rest when you want only your picks).
- Nothing branded: no logos, no real people, no characters from shows, no copies of existing prints or artists' compositions.

---
Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226
