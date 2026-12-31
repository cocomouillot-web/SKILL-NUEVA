# Format kits

One folder per format. A format counts as ready when its folder has `kit.json` and no `KIT-PENDIENTE.txt`. `reel formats`, `doctor`, `reel new --format <id>` and the catalogue page all read this.

```
kits/formatos/<id>/
  kit.json        {"format": "<id>", "engine": "canvas2d|stage3d", "files": ["my_kit.js"], "dirs": {"kit": "scenes/kit"}, "template": "template", "remove": ["scenes/hook.js"], "notes": "..."}
  my_kit.js       copied into the project's scenes/ by `reel new`
  template/       optional: overlaid on the engine's template (timeline.js or plan.js, starter scenes)
```

- `dirs`: folders copied into the project.
- `files`: kit code. `reel craft` does not count it as original work.
- `remove`: engine template files this format doesn't use.
- A kit is deterministic (a pure function of t) and holds no third-party logos, characters, footage or files.

---
Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226
