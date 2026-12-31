# Format: Gráficos de revista (business-magazine data page)

targets: mode=guidance motion=1.2 big=0.2 flat_level=1.0 flat_max=0.7 lines_s=3.7 helpers_s=0.5

These numbers come from one test reel (compound interest, 21 s). The tools report them and never fail on them: judge the frames.

**When to use.** Money, investing, prices, inflation, salaries, trends over years, before/after in numbers, comparing countries, years or options: anything a serious economics magazine would put on a data page. Pick `numeros` for one dramatic number on a dark screen, `infografia-flat` for many small everyday facts with icons. This format is ONE elegant chart per page that tells the story.

**Look.** Warm paper (#faf7f0), a masthead (double rule, section name, issue and page number) and a footer rule. Ink black text, ONE red (#d4312b) for the series that matters, a deep blue and greys for everything else. Hairline grids, no boxes, no shadows, no icons, no 3D. Type: Playfair Display 800 for headlines and big figures, Instrument Serif italic for annotations, Inter for kickers, axis labels and the source line. Captions sit at the top in Playfair 800 ink, the key word in red Instrument Serif italic with a red underline.

**Engine and kit.** canvas2d + `kits/formatos/graficos-revista/revista_kit.js` (`window.GR`). Read the header of `scenes/revista_kit.js`. Captions come from `GR.captions(K, t)` in each scene's `top()` (`reel.json` has `"captions": false`); `PHRASES` in timeline.js sets the emphasis and digit swaps.

**How a reel is built.**
- One scene = one magazine page = one chart. 2-4 pages per reel. `back()` calls `GR.page(K, t, { section, issue, page })`; bump the page number on each scene.
- Compute the data in a small `scenes/dados.js` (real formulas, not invented points) and draw from it.
- Page layout in scene space (x 90..990): kicker at y ≈ 470, headline (80-92 px, 2 lines) at y ≈ 570, dek (32 px) at y ≈ 780, chart box ≈ { x: 100, y: 880, w: 800, h: 600 }, source line at y = 1640. Captions use screen y 190-420, so keep page content below scene y ≈ 420.
- Each stressed word changes the chart: the axes draw, a line inks in (`GR.line` with `p` from `GR.prog(t, wi(n), dur)`), a second series follows, the area fills, a `GR.marker` lands on the final value with its label, a `GR.band` shades a period, a `GR.callout` points at a detail with an italic note, stacked bars rise one after another (`GR.bars` with `p` as `i => ...`), a pie sweeps, a `GR.figure` counts up.
- The cut between pages is `GR.turn(K, t, tCut)` in the outgoing scene's `top()` (the page slides off to the left). Cue a soft `swoosh` 0.3 s before each cut.
- Close on the takeaway: a big red `GR.figure` (a percentage or total) with a pie or one line of italic text under it.

**Rules.**
- Numbers must be real and computed or sourced; the source line says how they were calculated (`Cálculo: ...`) or where they come from. Never invent a source or a publication name.
- One red series per chart. Everything else blue or grey. No more than two series on a line chart.
- Text on the page ≥ 30 px except the axis ticks and the source line (22-26 px). Value labels on bars and markers ≥ 34 px.
- Keep annotations clear of data and labels: place callouts in empty chart areas, left of or above the line.
- No real magazine names, mastheads or logos: the masthead shows only a section, an issue number and a page.

---
Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226
