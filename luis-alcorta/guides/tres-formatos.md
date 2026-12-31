# Your topic in 3 formats

Before any voice is spent, the user sees their own topic. This is the moment they choose.

1. From the topic, recommend **3 formats** with a line each on why, from `catalogo/formatos.json` and the format guides. Use only formats with a kit (`reel formats`). If fewer than three have one, say so: offer the kit-less format only as an explicit experiment, and offer an invented one if nothing fits. If there's a channel with a fixed format, say so and ask whether they want to try others.
2. Write the scene's words: the hook line and one sentence (no full script yet).
3. For each format, make a sketch project and draw **one scene** of the topic, in that format, with its caption theme:
   ```
   node tools/reel.mjs new <VIDEOS>/<slug>/sketches/<format> --format <format>
   # write the line to script.txt
   python3 tools/tts.py <that project> --estimate
   # write the scene (draw THIS topic, not the template's placeholder)
   node tools/reel.mjs stills <that project> <t> --scale 1
   ```
   Use parallel helpers when `doctor` says parallel mode (sub-agents in Claude Code, worker subagents in Codex), in order otherwise. `reel export` refuses a project with estimated timings, so a sketch can't become a video by accident.
4. **Read each still yourself first** and fix what's wrong (cut-off text, empty stage, unreadable words).
5. Then show each image to the user (Claude Code: Read it; Codex: open it on their screen), numbered 1, 2, 3: "Say the number." If the client can't show images, `open` the files.
6. Their number decides. Keep that sketch as the first image of the real project.

No sound, no animation: say that these are single frames. Keep each sketch fast: it's a sketch, not a final.

---
Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226
