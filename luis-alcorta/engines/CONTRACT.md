# Engine contract (for whoever packages or extends an engine)

Two engines, and the look always comes from the format. Each engine is a self-contained renderer that the AI drives by writing scene files. Shared tooling lives in `tools/` and must stay engine-agnostic.

| engine | what it is | tech |
|---|---|---|
| `canvas2d` | 2D drawing, two layers, word-synced motion, captions themed per format | Canvas 2D (two layers + WebGL print shader) |
| `stage3d` | 3D worlds: studio or city looks, soft PBR shading, bloom, camera moves, DOM captions themed per format | three.js WebGL |

## Folder layout (per engine)

```
engines/<style>/
  core/        engine code, served at /engine/core/...  (never edited per reel)
  kits/        reusable prop/character libraries, served at /engine/kits/...
  template/    copied into every new project by `reel new`  (index.html, reel.json, plan/timeline, 2-3 example scenes, script.txt)
  tools/       optional engine-specific helpers
guides/engines/<engine>.md   THE guide the AI reads before writing scenes (tokens, API, scene contract, recipes, review checklist)
kits/formatos/<format>/      one format's kit (kits/formatos/README.md)
```

## The page contract (tools/reel.mjs relies on exactly this)

The project's `index.html` (from the template) is served over http by `tools/serve.mjs`:
- `/engine/...` → `engines/<style>/`, `/fonts/...` → `fonts/` (load `/fonts/fonts.css`), `/skill/...` → skill root, everything else → the project folder.

It must define:
- `window.READY`: a Promise that resolves once fonts, assets, words and all scenes are loaded and ready.
- `window.DURATION`: output length in seconds (normally: last word end + a short tail; the plan may extend it).
- `window.renderAt(t)`: draws output time `t` (seconds). Pure function of t (no wall clock, no Math.random; seeded RNG only), so frames can be rendered in any order. May return a Promise.
- `window.CAPTURE`: `'canvas'` (frame = `<canvas id="c">`, the frame size: 1080×1920 by default, see `aspect` below) or `'screenshot'` (WebGL + DOM overlays; the page is captured).
- `window.SFX` (optional): `[{t, name, gain}]` sound cues for `tools/mix.py` (names: whoosh swoosh pop click tick ding thud impact boom shimmer riser type cash stamp). Do not ship audio files for SFX.

Query params: `?t=3.5` (draw one frame), `?play` (real-time playback, with `audio/vo.mp3` playing in sync on click), `?only=<sceneId>` (only that scene, for fast checks).

## Inputs a project always has
- `build/words.json`: `[{"w","s","e"}]` word timings on the final audio clock (from `tools/tts.py`). Load it with fetch at runtime; no extra build step.
- `audio/vo.mp3`, `script.txt`, `reel.json` (`{style, format?, channel?, name, language, voice?, captions, theme, ...}`).
- Scenes cue on WORDS, never on hard-coded seconds: a helper like `wordAt('fingertip', fromT, nth)` / `wi(index)` with a sensible fallback.

## Rules
- Fonts only from `/fonts/` (all OFL). Put `"Fallback"` (on-demand non-Latin fonts) before any generic family in every font stack. Each format chooses its display fonts.
- No absolute paths, no machine-specific tools, no handles, no third-party brands or logos, no third-party footage, no music or SFX files (the mixer synthesizes SFX).
- Deterministic. Frame size from reel.json `"aspect"`: `"9:16"` (default) 1080×1920, `"16:9"` 1920×1080, `"1:1"` 1080×1080, any `"a:b"` with the short side 1080. The page sizes its frame from it (and accepts `?aspect=` to override) and sets `window.FRAME = {W, H, aspect}`; `tools/reel.mjs` sets the browser viewport and the video size from the same field and stops if they disagree.
- Safe zones, 9:16: Instagram UI covers the bottom ~300 px and right ~120 px; keep key content above y≈1400 (in screen space) and inside x 60..1020. 16:9 and 1:1: no UI over the video, ~60 px margins, captions at the bottom centre.
- Clarity over density: one hero object per beat, text ≥ 40 px on screen, readable states held ≥ 0.4 s.

---
Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226
