Example reel for the lowpoly kit (pt-BR, "the water cycle", 6 beats). After `node tools/reel.mjs new <project> --format lowpoly`:
copy plan.js, script.txt and scenes/*.js from here into the project (keep scenes/kit/), run
`python3 tools/tts.py <project> --estimate` (or the real voice) and `node tools/reel.mjs stills <project> 1 4 8 11 14 17`.
